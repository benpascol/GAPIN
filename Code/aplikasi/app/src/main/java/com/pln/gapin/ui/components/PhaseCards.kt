package com.pln.gapin.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Speed
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pln.gapin.data.PhaseData
import com.pln.gapin.ui.theme.*

@Composable
fun PhaseCardsSection(
    phaseR: PhaseData,
    phaseS: PhaseData,
    phaseT: PhaseData
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
        Text(
            text = "Telemetri 3-Fasa (Modbus RTU)",
            color = TextPrimary,
            fontWeight = FontWeight.Bold,
            fontSize = 16.sp,
            modifier = Modifier.padding(bottom = 12.dp)
        )

        SinglePhaseCard(phase = phaseR, accentColor = PhaseRColor)
        Spacer(modifier = Modifier.height(10.dp))
        SinglePhaseCard(phase = phaseS, accentColor = PhaseSColor)
        Spacer(modifier = Modifier.height(10.dp))
        SinglePhaseCard(phase = phaseT, accentColor = PhaseTColor)
    }
}

@Composable
fun SinglePhaseCard(
    phase: PhaseData,
    accentColor: Color
) {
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
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .background(accentColor, shape = RoundedCornerShape(5.dp))
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = phase.phaseName,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp
                    )
                }

                Text(
                    text = String.format("%.2f kW", phase.activePower),
                    color = accentColor,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp
                )
            }

            Spacer(modifier = Modifier.height(10.dp))
            HorizontalDivider(color = LightCardBorder)
            Spacer(modifier = Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                MetricItem(
                    label = "Tegangan (V)",
                    value = String.format("%.1f V", phase.voltage),
                    isWarning = phase.voltage < 207 || phase.voltage > 253
                )
                MetricItem(
                    label = "Arus (I)",
                    value = String.format("%.2f A", phase.current),
                    isWarning = phase.current > 25.0
                )
                MetricItem(
                    label = "Power Factor",
                    value = String.format("%.2f", phase.powerFactor),
                    isWarning = phase.powerFactor < 0.85
                )
            }
        }
    }
}

@Composable
fun MetricItem(
    label: String,
    value: String,
    isWarning: Boolean
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = label,
            color = TextSecondary,
            fontSize = 11.sp,
            fontWeight = FontWeight.Medium
        )
        Spacer(modifier = Modifier.height(2.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (isWarning) {
                Icon(
                    imageVector = Icons.Default.Warning,
                    contentDescription = "Warning",
                    tint = StatusWarning,
                    modifier = Modifier.size(12.dp)
                )
                Spacer(modifier = Modifier.width(2.dp))
            }
            Text(
                text = value,
                color = if (isWarning) StatusWarning else TextPrimary,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp
            )
        }
    }
}
