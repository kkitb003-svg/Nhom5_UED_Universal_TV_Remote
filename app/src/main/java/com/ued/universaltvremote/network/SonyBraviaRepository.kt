package com.ued.universaltvremote.network

import android.util.Log
import com.google.gson.Gson
import com.google.gson.JsonArray
import com.google.gson.JsonObject
import com.ued.universaltvremote.model.TvApp
import com.ued.universaltvremote.model.TvBrand
import com.ued.universaltvremote.model.TvDevice
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.TimeUnit

class SonyBraviaRepository : TvRemoteRepository {

    companion object {
        private const val TAG = "SonyBraviaRepo"
        private const val DEFAULT_PSK = "0000"
        private const val MAX_RECONNECT_ATTEMPTS = 5
        private val JSON_MEDIA_TYPE = "application/json; charset=utf-8".toMediaType()
        private val XML_MEDIA_TYPE = "text/xml; charset=utf-8".toMediaType()
    }

    private enum class SonyAuthMode {
        NONE,
        PSK
    }

    private val gson = Gson()
    private val client = OkHttpClient.Builder()
        .connectTimeout(3, TimeUnit.SECONDS)
        .readTimeout(3, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val defaultIrccCodes = mapOf(
        "KEY_HOME" to "AAAAAQAAAAEAAABgAw==",
        "KEY_LEFT" to "AAAAAQAAAAEAAAA0Aw==",
        "KEY_RIGHT" to "AAAAAQAAAAEAAAAzAw==",
        "KEY_UP" to "AAAAAQAAAAEAAAB0Aw==",
        "KEY_DOWN" to "AAAAAQAAAAEAAAB1Aw==",
        "KEY_ENTER" to "AAAAAQAAAAEAAABlAw==",
        "KEY_RETURN" to "AAAAAgAAAJcAAAAjAw==",
        "KEY_BACK" to "AAAAAgAAAJcAAAAjAw==",
        "KEY_VOLUP" to "AAAAAQAAAAEAAAASAw==",
        "KEY_VOLDOWN" to "AAAAAQAAAAEAAAATAw==",
        "KEY_MUTE" to "AAAAAQAAAAEAAAAUAw==",
        "KEY_POWER" to "AAAAAQAAAAEAAAAVAw==",
        "KEY_SOURCE" to "AAAAAQAAAAEAAAAlAw==",
        "KEY_CHUP" to "AAAAAQAAAAEAAAAQAw==",
        "KEY_CHDOWN" to "AAAAAQAAAAEAAAARAw==",
        "KEY_PLAY" to "AAAAAgAAAJcAAAAaAw==",
        "KEY_PAUSE" to "AAAAAgAAAJcAAAAZAw==",
        "KEY_STOP" to "AAAAAgAAAJcAAAAYAw==",
        "KEY_RED" to "AAAAAgAAAJcAAAAlAw==",
        "KEY_GREEN" to "AAAAAgAAAJcAAAAmAw==",
        "KEY_YELLOW" to "AAAAAgAAAJcAAAAnAw==",
        "KEY_BLUE" to "AAAAAgAAAJcAAAAkAw==",
        "KEY_MENU" to "AAAAAgAAAJcAAAA2Aw==",
        "KEY_INFO" to "AAAAAQAAAAEAAAA6Aw==",
        "KEY_0" to "AAAAAQAAAAEAAAAJAw==",
        "KEY_1" to "AAAAAQAAAAEAAAAAAw==",
        "KEY_2" to "AAAAAQAAAAEAAAABAw==",
        "KEY_3" to "AAAAAQAAAAEAAAACAw==",
        "KEY_4" to "AAAAAQAAAAEAAAADAw==",
        "KEY_5" to "AAAAAQAAAAEAAAAEAw==",
        "KEY_6" to "AAAAAQAAAAEAAAAFAw==",
        "KEY_7" to "AAAAAQAAAAEAAAAGAw==",
        "KEY_8" to "AAAAAQAAAAEAAAAHAw==",
        "KEY_9" to "AAAAAQAAAAEAAAAIAw==",
        "KEY_REWIND" to "AAAAAgAAAJcAAAAbAw==",
        "KEY_FF" to "AAAAAgAAAJcAAAAcAw=="
    )

    private val resolvedIrccCodes = ConcurrentHashMap(defaultIrccCodes)
    private var currentDevice: TvDevice? = null
    private var reconnectJob: Job? = null
    private var manualDisconnect = false
    private var reconnectAttempts = 0
    private var connectionEstablished = false
    private var authMode: SonyAuthMode = SonyAuthMode.NONE

    private val _connectionState = MutableStateFlow<ConnectionState>(ConnectionState.Disconnected)
    override val connectionState: StateFlow<ConnectionState> = _connectionState

    override fun connect(device: TvDevice) {
        manualDisconnect = false
        reconnectJob?.cancel()
        reconnectAttempts = 0
        connectionEstablished = false
        currentDevice = device.copy(brand = TvBrand.SONY, port = if (device.port > 0) device.port else 80)
        _connectionState.value = ConnectionState.Connecting

        scope.launch {
            val resolvedDevice = getDeviceInfo(currentDevice!!.ip, currentDevice!!.port) ?: currentDevice!!
            currentDevice = resolvedDevice

            when (val mode = resolveAuthMode(resolvedDevice.ip)) {
                SonyAuthMode.NONE,
                SonyAuthMode.PSK -> {
                    authMode = mode
                    refreshRemoteControllerInfo(resolvedDevice.ip)
                    connectionEstablished = true
                    _connectionState.value = ConnectionState.Connected(resolvedDevice)
                }

                null -> {
                    _connectionState.value = ConnectionState.Error(buildUnsupportedMessage(resolvedDevice.ip))
                }
            }
        }
    }

    override fun disconnect() {
        manualDisconnect = true
        reconnectJob?.cancel()
        currentDevice = null
        connectionEstablished = false
        authMode = SonyAuthMode.NONE
        resolvedIrccCodes.clear()
        resolvedIrccCodes.putAll(defaultIrccCodes)
        _connectionState.value = ConnectionState.Disconnected
    }

    override fun sendKey(keyCode: String) {
        val ip = currentDevice?.ip ?: return
        val irccCode = resolvedIrccCodes[keyCode]
        if (irccCode == null) {
            Log.w(TAG, "Unsupported Sony key: $keyCode")
            return
        }

        scope.launch {
            val success = sendIrcc(ip, irccCode)
            if (!success && connectionEstablished && !manualDisconnect) {
                scheduleReconnect(currentDevice ?: return@launch)
            }
        }
    }

    override fun sendText(text: String): Boolean {
        val ip = currentDevice?.ip ?: return false
        scope.launch {
            text.forEach { char ->
                val irccCode = resolvedIrccCodes["KEY_${char.uppercaseChar()}"]
                if (irccCode != null) {
                    sendIrcc(ip, irccCode)
                    delay(150)
                }
            }
        }
        return true
    }

    override suspend fun launchApp(appId: String) {
        val ip = currentDevice?.ip ?: return
        withContext(Dispatchers.IO) {
            val payload = JsonObject().apply {
                addProperty("method", "setActiveApp")
                addProperty("id", 1)
                addProperty("version", "1.0")
                add("params", JsonArray().apply {
                    add(JsonObject().apply { addProperty("uri", appId) })
                })
            }.toString()

            runCatching {
                client.newCall(
                    Request.Builder()
                        .url("http://$ip/sony/appControl")
                        .applyAuthHeaders(authHeaders())
                        .post(payload.toRequestBody(JSON_MEDIA_TYPE))
                        .build()
                ).execute().close()
            }
        }
    }

    override suspend fun fetchInstalledApps(): List<TvApp> = withContext(Dispatchers.IO) {
        val ip = currentDevice?.ip ?: return@withContext emptyList()
        val payload = JsonObject().apply {
            addProperty("method", "getApplicationList")
            addProperty("id", 1)
            addProperty("version", "1.0")
            add("params", JsonArray())
        }.toString()

        runCatching {
            client.newCall(
                Request.Builder()
                    .url("http://$ip/sony/appControl")
                    .applyAuthHeaders(authHeaders())
                    .post(payload.toRequestBody(JSON_MEDIA_TYPE))
                    .build()
            ).execute().use { response ->
                val body = response.body?.string() ?: return@use emptyList<TvApp>()
                val json = gson.fromJson(body, JsonObject::class.java)
                val result = json.getAsJsonArray("result") ?: return@use emptyList<TvApp>()
                if (result.size() == 0) return@use emptyList<TvApp>()
                result[0].asJsonArray.mapNotNull { element ->
                    val obj = element.asJsonObject
                    val title = obj.get("title")?.asString ?: return@mapNotNull null
                    val uri = obj.get("uri")?.asString ?: return@mapNotNull null
                    TvApp(appId = uri, name = title)
                }.sortedBy { it.name.lowercase() }
            }
        }.getOrDefault(emptyList())
    }

    override suspend fun getDeviceInfo(ip: String, port: Int): TvDevice? = withContext(Dispatchers.IO) {
        tryGetSystemInformation(ip, port, emptyMap())
            ?: tryGetSystemInformation(ip, port, mapOf("X-Auth-PSK" to DEFAULT_PSK))
    }

    private suspend fun tryGetSystemInformation(ip: String, port: Int, headers: Map<String, String>): TvDevice? = withContext(Dispatchers.IO) {
        val payload = JsonObject().apply {
            addProperty("method", "getSystemInformation")
            addProperty("id", 1)
            addProperty("version", "1.0")
            add("params", JsonArray())
        }.toString()

        runCatching {
            client.newCall(
                Request.Builder()
                    .url("http://$ip/sony/system")
                    .applyAuthHeaders(headers)
                    .post(payload.toRequestBody(JSON_MEDIA_TYPE))
                    .build()
            ).execute().use { response ->
                if (!response.isSuccessful) return@use null
                val body = response.body?.string() ?: return@use null
                val json = gson.fromJson(body, JsonObject::class.java)
                val result = json.getAsJsonArray("result")?.firstObjectOrNull() ?: return@use null
                val name = result.get("name")?.asString?.takeIf { it.isNotBlank() }
                    ?: result.get("model")?.asString?.takeIf { it.isNotBlank() }
                    ?: "Sony BRAVIA ($ip)"

                TvDevice(
                    name = name,
                    ip = ip,
                    port = if (port > 0) port else 80,
                    macAddress = result.get("macAddr")?.asString.orEmpty(),
                    modelYear = result.get("model")?.asString.orEmpty(),
                    brand = TvBrand.SONY
                )
            }
        }.getOrNull()
    }

    private suspend fun refreshRemoteControllerInfo(ip: String) = withContext(Dispatchers.IO) {
        val payload = JsonObject().apply {
            addProperty("method", "getRemoteControllerInfo")
            addProperty("id", 2)
            addProperty("version", "1.0")
            add("params", JsonArray())
        }.toString()

        runCatching {
            client.newCall(
                Request.Builder()
                    .url("http://$ip/sony/system")
                    .applyAuthHeaders(authHeaders())
                    .post(payload.toRequestBody(JSON_MEDIA_TYPE))
                    .build()
            ).execute().use { response ->
                val body = response.body?.string() ?: return@use
                val json = gson.fromJson(body, JsonObject::class.java)
                val result = json.getAsJsonArray("result") ?: return@use
                if (result.size() < 2) return@use
                val commands = result[1].asJsonArray

                commands.forEach { element ->
                    val command = element.asJsonObject
                    val genericKey = mapSonyCommandToGenericKey(command.get("name")?.asString) ?: return@forEach
                    val value = command.get("value")?.asString ?: return@forEach
                    resolvedIrccCodes[genericKey] = value
                }
            }
        }.onFailure {
            Log.d(TAG, "Sony remote info fetch failed: ${it.message}")
        }
    }

    private fun mapSonyCommandToGenericKey(commandName: String?): String? {
        val normalized = commandName?.lowercase()?.replace(" ", "").orEmpty()
        return when (normalized) {
            "power", "poweroff" -> "KEY_POWER"
            "input", "tvinput", "inputselect" -> "KEY_SOURCE"
            "home" -> "KEY_HOME"
            "up" -> "KEY_UP"
            "down" -> "KEY_DOWN"
            "left" -> "KEY_LEFT"
            "right" -> "KEY_RIGHT"
            "confirm", "enter" -> "KEY_ENTER"
            "return", "back" -> "KEY_RETURN"
            "actionmenu", "menu" -> "KEY_MENU"
            "display", "info" -> "KEY_INFO"
            "volumeup" -> "KEY_VOLUP"
            "volumedown" -> "KEY_VOLDOWN"
            "mute" -> "KEY_MUTE"
            "channelup" -> "KEY_CHUP"
            "channeldown" -> "KEY_CHDOWN"
            "play" -> "KEY_PLAY"
            "pause" -> "KEY_PAUSE"
            "stop" -> "KEY_STOP"
            "red" -> "KEY_RED"
            "green" -> "KEY_GREEN"
            "yellow" -> "KEY_YELLOW"
            "blue" -> "KEY_BLUE"
            "rewind", "rew" -> "KEY_REWIND"
            "forward", "fwd" -> "KEY_FF"
            else -> null
        }
    }

    private suspend fun resolveAuthMode(ip: String): SonyAuthMode? = withContext(Dispatchers.IO) {
        when {
            validateConnection(ip, emptyMap()) -> SonyAuthMode.NONE
            validateConnection(ip, mapOf("X-Auth-PSK" to DEFAULT_PSK)) -> SonyAuthMode.PSK
            else -> null
        }
    }

    private suspend fun validateConnection(ip: String, headers: Map<String, String>): Boolean = withContext(Dispatchers.IO) {
        val payload = JsonObject().apply {
            addProperty("method", "getPowerStatus")
            addProperty("id", 50)
            addProperty("version", "1.0")
            add("params", JsonArray())
        }.toString()

        runCatching {
            client.newCall(
                Request.Builder()
                    .url("http://$ip/sony/system")
                    .applyAuthHeaders(headers)
                    .post(payload.toRequestBody(JSON_MEDIA_TYPE))
                    .build()
            ).execute().use { response ->
                response.isSuccessful && gson.fromJson(response.body?.string(), JsonObject::class.java)?.get("error") == null
            }
        }.getOrDefault(false)
    }

    private suspend fun sendIrcc(ip: String, irccCode: String): Boolean = withContext(Dispatchers.IO) {
        val xmlPayload = """
            <?xml version="1.0"?>
            <s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/">
                <s:Body>
                    <u:X_SendIRCC xmlns:u="urn:schemas-sony-com:service:IRCC:1">
                        <IRCCCode>$irccCode</IRCCCode>
                    </u:X_SendIRCC>
                </s:Body>
            </s:Envelope>
        """.trimIndent()

        runCatching {
            client.newCall(
                Request.Builder()
                    .url("http://$ip/sony/ircc")
                    .applyAuthHeaders(authHeaders())
                    .addHeader("SOAPAction", "\"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC\"")
                    .post(xmlPayload.toRequestBody(XML_MEDIA_TYPE))
                    .build()
            ).execute().use { it.isSuccessful }
        }.getOrDefault(false)
    }

    private fun authHeaders(): Map<String, String> {
        return when (authMode) {
            SonyAuthMode.NONE -> emptyMap()
            SonyAuthMode.PSK -> mapOf("X-Auth-PSK" to DEFAULT_PSK)
        }
    }

    private fun buildUnsupportedMessage(ip: String): String {
        return if (hasModernGoogleTvRemoteService(ip)) {
            "This BRAVIA is exposing Google TV/Android TV remote services instead of legacy BRAVIA IP Control. " +
                "Official Google TV / Google Home remotes work because they use a different pairing protocol than this repository."
        } else {
            "Cannot connect to Sony TV via legacy BRAVIA IP Control. If your TV uses PSK mode, set IP Control PSK to '$DEFAULT_PSK'."
        }
    }

    private fun hasModernGoogleTvRemoteService(ip: String): Boolean {
        return listOf(6466, 6467, 8008, 8009).any { port -> isPortOpen(ip, port) }
    }

    private fun isPortOpen(ip: String, port: Int): Boolean {
        return runCatching {
            Socket().use { socket ->
                socket.connect(InetSocketAddress(ip, port), 300)
                true
            }
        }.getOrDefault(false)
    }

    private fun scheduleReconnect(device: TvDevice) {
        if (manualDisconnect) return
        if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
            _connectionState.value = ConnectionState.Error("Lost connection to Sony TV.")
            return
        }

        reconnectJob?.cancel()
        reconnectAttempts++
        _connectionState.value = ConnectionState.Connecting

        reconnectJob = scope.launch {
            delay(reconnectAttempts * 2000L)
            if (!manualDisconnect && currentDevice?.ip == device.ip) {
                val mode = resolveAuthMode(device.ip)
                if (mode != null) {
                    authMode = mode
                    reconnectAttempts = 0
                    connectionEstablished = true
                    _connectionState.value = ConnectionState.Connected(device)
                } else {
                    scheduleReconnect(device)
                }
            }
        }
    }

    private fun Request.Builder.applyAuthHeaders(headers: Map<String, String>): Request.Builder {
        headers.forEach { (key, value) -> addHeader(key, value) }
        return this
    }

    private fun JsonArray.firstObjectOrNull(): JsonObject? {
        if (size() == 0) return null
        return runCatching { get(0).asJsonObject }.getOrNull()
    }
}
