package com.pln.gapin.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Code
import androidx.compose.material.icons.filled.DeveloperBoard
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pln.gapin.data.GapinTelemetryState
import com.pln.gapin.ui.theme.*

@Composable
fun NodeTabSection(state: GapinTelemetryState) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(bottom = 12.dp)
        ) {
            Icon(
                imageVector = Icons.Default.DeveloperBoard,
                contentDescription = "Node Info",
                tint = PlnPrimaryBlue,
                modifier = Modifier.size(20.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "Hardware & Lineage Data",
                color = TextPrimary,
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp
            )
        }

        // Hardware Details Card
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, LightCardBorder, RoundedCornerShape(14.dp)),
            colors = CardDefaults.cardColors(containerColor = LightSurface),
            shape = RoundedCornerShape(14.dp),
            elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(14.dp)
            ) {
                InfoRow("Microcontroller", "ESP32-WROOM-32 DevKit")
                InfoRow("Interface Module", "MAX485 TTL to RS485")
                InfoRow("KWH Meter Model", "Fort FCN3000 (Modbus RTU)")
                InfoRow("Thermal Sensors", "3x MLX IR (Kabel R, S, T)")
                InfoRow("Ambient Channel", "IR Sensor Fasa R (Ambient Temp)")
                InfoRow("Baudrate & Format", "9600 8N1 (Delay 300ms)")
                InfoRow("Substation Location", state.nodeInfo.location)
                InfoRow("Google Drive Backup", state.nodeInfo.gdriveStatus)
                InfoRow("Database Engine", state.nodeInfo.dbEngine)
                InfoRow("Uptime", "${state.nodeInfo.uptimeSeconds}s")
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Raw JSON Payload Card
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, LightCardBorder, RoundedCornerShape(14.dp)),
            colors = CardDefaults.cardColors(containerColor = LightSurface),
            shape = RoundedCornerShape(14.dp),
            elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(14.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.Code,
                        contentDescription = "JSON",
                        tint = PlnPrimaryBlue,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "JSON Kanonik Payload (PLN Standard)",
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(180.dp)
                        .background(Color(0xFF0F172A), shape = RoundedCornerShape(8.dp))
                        .padding(10.dp)
                ) {
                    Text(
                        text = if (state.rawJsonCanonical.isNotEmpty()) state.rawJsonCanonical else "// Waiting for telemetry payload...",
                        color = Color(0xFF34D399), // Emerald code text
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.verticalScroll(rememberScrollState())
                    )
                }
            }
        }
    }
}

@Composable
fun InfoRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(text = label, color = TextSecondary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
        Text(text = value, color = TextPrimary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
    }
}
