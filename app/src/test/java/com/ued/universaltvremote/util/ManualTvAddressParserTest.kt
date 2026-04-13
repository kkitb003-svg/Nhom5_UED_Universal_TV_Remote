package com.ued.universaltvremote.util

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ManualTvAddressParserTest {

    @Test
    fun `parseManualTvAddress supports raw host and port`() {
        val parsed = parseManualTvAddress("192.168.1.50:8001")

        assertEquals("192.168.1.50", parsed?.host)
        assertEquals(8001, parsed?.port)
    }

    @Test
    fun `parseManualTvAddress strips scheme and path`() {
        val parsed = parseManualTvAddress("http://living-room-tv.local:8060/query/apps")

        assertEquals("living-room-tv.local", parsed?.host)
        assertEquals(8060, parsed?.port)
    }

    @Test
    fun `parseManualTvAddress returns null for blank input`() {
        assertNull(parseManualTvAddress("   "))
    }
}
