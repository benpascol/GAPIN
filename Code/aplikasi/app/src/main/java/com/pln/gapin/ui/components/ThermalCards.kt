package com.pln.gapin.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.MeetingRoom
import androidx.compose.material.icons.filled.Sensors
import androidx.compose.material.icons.filled.SensorsOff
import androidx.compose.material.icons.filled.Thermostat
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pln.gapin.data.RoomThermalData
import com.pln.gapin.data.ThermalData
import com.pln.gapin.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ThermalCardsSection(
    thermals: List<ThermalData>,
    roomThermal: RoomThermalData = RoomThermalData(),
    onToggleSensorOnline: ((String) -> Unit)? = null
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
        // Section Header: Suhu Kabel
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(bottom = 8.dp)
        ) {
            Icon(
                imageVector = Icons.Default.Thermostat,
                contentDescription = "Thermal",
                tint = PlnRed,
                modifier = Modifier.size(20.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "Sensor Suhu Infrared Kabel (Busbar Panel)",
                color = TextPrimary,
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp
            )
        }

        // 3 Phase IR Cable Temperature Cards
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            thermals.forEach { item ->
                SingleThermalCard(
                    item = item,
                    modifier = Modifier.weight(1f),
                    onToggle = { onToggleSensorOnline?.invoke(item.sensorId) }
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Section Header & Card: Suhu Ruang Panel Gardu (Ambient IR)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(bottom = 8.dp)
        ) {
            Icon(
                imageVector = Icons.Default.MeetingRoom,
                contentDescription = "Room Temp",
                tint = PlnPrimaryBlue,
                modifier = Modifier.size(20.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "Sensor Suhu Ruang Panel Gardu (Ambient)",
                color = TextPrimary,
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp
            )
        }

        RoomThermalCard(
            roomThermal = roomThermal,
            onToggle = { onToggleSensorOnline?.invoke("TH-01-AMB") }
        )

        // Diagnostic Sensor Offline Simulator Tool
        if (onToggleSensorOnline != null) {
            Spacer(modifier = Modifier.height(14.dp))
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, LightCardBorder, RoundedCornerShape(12.dp)),
                colors = CardDefaults.cardColors(containerColor = LightSurface),
                shape = RoundedCornerShape(12.dp)
            ) {
                Column(
                    modifier = Modifier.padding(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Build,
                            contentDescription = "Diagnostic",
                            tint = PhaseSColor,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "Uji Diagnostik: Klik Sensor untuk Simulasi Mati/Error",
                            color = TextPrimary,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 12.sp
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        thermals.forEach { sensor ->
                            val isOnline = sensor.isOnline
                            FilterChip(
                                selected = !isOnline,
                                onClick = { onToggleSensorOnline(sensor.sensorId) },
                                label = {
                                    Text(
                                        text = "${sensor.sensorId}: ${if (isOnline) "ON" else "OFFLINE"}",
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                },
                                leadingIcon = {
                                    Icon(
                                        imageVector = if (isOnline) Icons.Default.Sensors else Icons.Default.SensorsOff,
                                        contentDescription = null,
                                        modifier = Modifier.size(12.dp)
                                    )
                                },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = StatusCritical.copy(alpha = 0.15f),
                                    selectedLabelColor = StatusCritical,
                                    containerColor = LightCardSubtle,
                                    labelColor = TextSecondary
                                )
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun SingleThermalCard(
    item: ThermalData,
    modifier: Modifier = Modifier,
    onToggle: (() -> Unit)? = null
) {
    val isOffline = !item.isOnline || item.status == "OFFLINE" || item.status == "SENSOR_ERROR"
    val statusColor = when {
        isOffline -> StatusCritical
        item.status == "CRITICAL" -> StatusCritical
        item.status == "WARNING" -> StatusWarning
        else -> StatusNormal
    }

    Card(
        modifier = modifier
            .border(1.dp, LightCardBorder, RoundedCornerShape(12.dp))
            .then(if (onToggle != null) Modifier.clickable { onToggle() } else Modifier),
        colors = CardDefaults.cardColors(containerColor = LightSurface),
        shape = RoundedCornerShape(12.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = item.sensorId,
                color = TextSecondary,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = item.location,
                color = TextSecondary,
                fontSize = 9.sp
            )
            Spacer(modifier = Modifier.height(4.dp))
            if (isOffline) {
                Text(
                    text = "--.- °C",
                    color = StatusCritical,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            } else {
                Text(
                    text = String.format("%.1f°C", item.temperature),
                    color = statusColor,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
            Surface(
                color = statusColor.copy(alpha = 0.15f),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text(
                    text = if (isOffline) "SENSOR ERROR" else item.status,
                    color = statusColor,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                )
            }
        }
    }
}

@Composable
fun RoomThermalCard(
    roomThermal: RoomThermalData,
    onToggle: (() -> Unit)? = null
) {
    val isOffline = !roomThermal.isOnline || roomThermal.status == "OFFLINE"
    val statusColor = when {
        isOffline -> StatusCritical
        roomThermal.status == "WARNING" -> StatusWarning
        else -> PlnPrimaryBlue
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, LightCardBorder, RoundedCornerShape(14.dp))
            .then(if (onToggle != null) Modifier.clickable { onToggle() } else Modifier),
        colors = CardDefaults.cardColors(containerColor = LightSurface),
        shape = RoundedCornerShape(14.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = roomThermal.location,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Surface(
                        color = statusColor.copy(alpha = 0.15f),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text(
                            text = if (isOffline) "SENSOR OFFLINE" else "AKURAT",
                            color = statusColor,
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "Sumber: ${roomThermal.sourceSensor}",
                    color = TextSecondary,
                    fontSize = 11.sp
                )
                if (isOffline) {
                    Text(
                        text = "Status: Perangkat ESP32 Hidup, Sensor IR Mati/Putus",
                        color = StatusCritical,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }

            Box(
                modifier = Modifier
                    .background(statusColor.copy(alpha = 0.12f), shape = RoundedCornerShape(10.dp))
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                if (isOffline) {
                    Text(
                        text = "--.- °C",
                        color = StatusCritical,
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp
                    )
                } else {
                    Text(
                        text = String.format("%.1f°C", roomThermal.temperature),
                        color = statusColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp
                    )
                }
            }
        }
    }
}
