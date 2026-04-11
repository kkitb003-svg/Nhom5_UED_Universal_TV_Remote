package com.ued.universaltvremote.ui

import android.app.Activity
import android.content.Context
import android.media.projection.MediaProjectionManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DesktopWindows
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.ScreenShare
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.ued.universaltvremote.network.ConnectionState
import com.ued.universaltvremote.network.ScreenMirrorServer
import com.ued.universaltvremote.network.ScreenMirrorService
import com.ued.universaltvremote.ui.theme.CyanAccent
import com.ued.universaltvremote.ui.theme.ErrorRed
import com.ued.universaltvremote.ui.theme.NavyBackground
import com.ued.universaltvremote.ui.theme.OnSurfaceMuted
import com.ued.universaltvremote.ui.theme.SuccessGreen
import com.ued.universaltvremote.ui.theme.SurfaceDark
import com.ued.universaltvremote.ui.theme.SurfaceVariantDark
import com.ued.universaltvremote.util.LocalNetworkAddressResolver
import com.ued.universaltvremote.viewmodel.MainViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun MirrorScreen(viewModel: MainViewModel) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val connectionState by viewModel.connectionState.collectAsState()
    val isConnected = connectionState is ConnectionState.Connected
    val device = (connectionState as? ConnectionState.Connected)?.device

    val mirrorServer = remember { ScreenMirrorServer() }
    var isMirroring by remember { mutableStateOf(false) }
    var streamUrl by remember { mutableStateOf("") }

    val projectionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK && result.data != null) {
            scope.launch {
                try {
                    ScreenMirrorService.start(context)
                    waitForForegroundMirrorService()

                    mirrorServer.startProjection(result.resultCode, result.data!!, context)

                    val localIp = LocalNetworkAddressResolver.getPreferredIpv4Address(
                        context = context,
                        remoteIp = device?.ip
                    ) ?: throw IllegalStateException("Could not resolve the phone's Wi-Fi IP address")

                    streamUrl = "http://$localIp:8889/viewer"
                    isMirroring = true
                    viewModel.openUrlOnTv(streamUrl)
                    viewModel.showSnackbar("Screen mirroring started")
                } catch (e: Exception) {
                    mirrorServer.stop()
                    ScreenMirrorService.stop(context)
                    viewModel.showSnackbar("Failed to start screen mirroring: ${e.message}")
                }
            }
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            mirrorServer.stop()
            ScreenMirrorService.stop(context)
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(NavyBackground)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    "Screen Mirror",
                    style = MaterialTheme.typography.titleLarge,
                    color = CyanAccent,
                    modifier = Modifier.weight(1f)
                )
                if (isMirroring) {
                    Box(Modifier.size(10.dp).background(SuccessGreen, CircleShape))
                    Spacer(Modifier.width(8.dp))
                    Text("Live", style = MaterialTheme.typography.labelSmall, color = SuccessGreen, fontWeight = FontWeight.Bold)
                }
            }

            if (!isConnected) {
                NotConnectedPlaceholder(subtitle = "Connect to a TV to start screen mirroring")
                return@Column
            }

            Spacer(Modifier.height(16.dp))

            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = SurfaceDark),
                border = androidx.compose.foundation.BorderStroke(
                    1.dp,
                    if (isMirroring) SuccessGreen.copy(0.5f) else CyanAccent.copy(0.2f)
                )
            ) {
                Column(
                    Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .size(80.dp)
                            .background(
                                if (isMirroring) SuccessGreen.copy(0.1f) else CyanAccent.copy(0.1f),
                                CircleShape
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            if (isMirroring) Icons.Default.ScreenShare else Icons.Default.DesktopWindows,
                            null,
                            tint = if (isMirroring) SuccessGreen else CyanAccent,
                            modifier = Modifier.size(40.dp)
                        )
                    }

                    Spacer(Modifier.height(16.dp))

                    Text(
                        if (isMirroring) "Mirroring screen" else "Ready to mirror",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Spacer(Modifier.height(4.dp))

                    if (isMirroring) {
                        Text(
                            streamUrl,
                            style = MaterialTheme.typography.bodySmall,
                            color = OnSurfaceMuted,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    } else {
                        Text(
                            "Tap to start streaming the phone screen to the TV browser",
                            style = MaterialTheme.typography.bodySmall,
                            color = OnSurfaceMuted
                        )
                    }

                    Spacer(Modifier.height(20.dp))

                    if (!isMirroring) {
                        Button(
                            onClick = {
                                val manager = context.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
                                projectionLauncher.launch(manager.createScreenCaptureIntent())
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = CyanAccent, contentColor = NavyBackground),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(Icons.Default.ScreenShare, null, modifier = Modifier.size(20.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Start Mirroring", fontWeight = FontWeight.Bold)
                        }
                    } else {
                        Button(
                            onClick = {
                                mirrorServer.stop()
                                ScreenMirrorService.stop(context)
                                isMirroring = false
                                streamUrl = ""
                                viewModel.showSnackbar("Mirroring stopped")
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = ErrorRed.copy(alpha = 0.15f),
                                contentColor = ErrorRed
                            ),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(Icons.Default.Stop, null, modifier = Modifier.size(20.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Stop Mirroring")
                        }
                    }
                }
            }

            Spacer(Modifier.height(12.dp))

            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = SurfaceVariantDark.copy(alpha = 0.5f))
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text("Specifications", style = MaterialTheme.typography.titleSmall, color = CyanAccent)
                    Spacer(Modifier.height(8.dp))
                    SpecRow("Resolution", "Adaptive up to 1280px")
                    SpecRow("FPS", "~15 fps")
                    SpecRow("Format", "MJPEG over HTTP")
                    SpecRow("Port", "8889")
                }
            }

            Spacer(Modifier.height(12.dp))

            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = SurfaceVariantDark.copy(alpha = 0.5f))
            ) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.Top) {
                    Icon(Icons.Default.Info, null, tint = CyanAccent.copy(alpha = 0.6f), modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        "Screen mirroring captures the phone screen and streams it to the TV browser. " +
                            "Audio is not mirrored and both devices must stay on the same Wi-Fi network.",
                        style = MaterialTheme.typography.bodySmall,
                        color = OnSurfaceMuted
                    )
                }
            }

            Spacer(Modifier.height(80.dp))
        }
    }
}

@Composable
private fun SpecRow(label: String, value: String) {
    Row(
        Modifier
            .fillMaxWidth()
            .padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = OnSurfaceMuted)
        Text(value, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.Medium)
    }
}

private suspend fun waitForForegroundMirrorService() {
    repeat(20) {
        if (ScreenMirrorService.isRunning) return
        delay(100L)
    }
    throw IllegalStateException("Foreground mirror service did not start in time")
}
