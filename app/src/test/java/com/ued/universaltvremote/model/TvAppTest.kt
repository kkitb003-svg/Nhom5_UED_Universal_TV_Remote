package com.ued.universaltvremote.model

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class TvAppTest {

    @Test
    fun `iconUrl uses Samsung REST port even when remote uses WSS`() {
        val app = TvApp(appId = "org.tizen.browser", name = "Browser")
        val device = TvDevice(
            name = "Samsung TV",
            ip = "192.168.1.40",
            port = 8002,
            brand = TvBrand.SAMSUNG
        )

        assertEquals(
            "http://192.168.1.40:8001/api/v2/applications/org.tizen.browser/icon",
            app.iconUrl(device)
        )
    }

    @Test
    fun `iconUrl uses Roku icon endpoint`() {
        val app = TvApp(appId = "837", name = "YouTube")
        val device = TvDevice(
            name = "Roku TV",
            ip = "192.168.1.55",
            port = 8060,
            brand = TvBrand.ROKU
        )

        assertEquals(
            "http://192.168.1.55:8060/query/icon/837",
            app.iconUrl(device)
        )
    }

    @Test
    fun `iconUrl returns null for unsupported brands`() {
        val app = TvApp(appId = "netflix", name = "Netflix")
        val device = TvDevice(
            name = "LG TV",
            ip = "192.168.1.60",
            port = 3001,
            brand = TvBrand.LG
        )

        assertNull(app.iconUrl(device))
    }
}
