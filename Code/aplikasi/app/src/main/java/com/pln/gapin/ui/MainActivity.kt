package com.pln.gapin.ui

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Assessment
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Memory
import androidx.compose.material.icons.filled.Thermostat
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pln.gapin.data.GapinViewModel
import com.pln.gapin.ui.components.*
import com.pln.gapin.ui.theme.*

class MainActivity : ComponentActivity() {

    private val viewModel: GapinViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            GapinTheme {
                MainScreen(viewModel = viewModel)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen(viewModel: GapinViewModel) {
    val state by viewModel.uiState.collectAsState()
    var selectedTabIndex by remember { mutableStateOf(0) }

    val tabTitles = listOf("Ringkasan", "3-Fasa", "ML & Thermal", "Hardware")
    val tabIcons = listOf(
        Icons.Default.Assessment,
        Icons.Default.Bolt,
        Icons.Default.Thermostat,
        Icons.Default.Memory
    )

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        // Yellow Box with Red Lightning Bolt Icon (Official PLN Logo identity)
                        Surface(
                            color = PlnYellow,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.size(32.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Default.Bolt,
                                    contentDescription = "PLN Logo",
                                    tint = PlnRed,
                                    modifier = Modifier.size(22.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text(
                                text = "GAPIN SCADA Mobile",
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 17.sp
                            )
                            Text(
                                text = "PT PLN (Persero) UP3 Mojokerto",
                                color = PlnYellow,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 11.sp
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = PlnDarkBlue)
            )
        },
        containerColor = LightBackground
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            HeaderPanel(
                state = state,
                onToggleSimulated = { viewModel.toggleSimulationMode() },
                onSelectGardu = { gardu -> viewModel.selectGardu(gardu) }
            )

            // Official PLN Light Tab Row
            TabRow(
                selectedTabIndex = selectedTabIndex,
                containerColor = LightSurface,
                contentColor = PlnPrimaryBlue,
                divider = { HorizontalDivider(color = LightCardBorder) }
            ) {
                tabTitles.forEachIndexed { index, title ->
                    Tab(
                        selected = selectedTabIndex == index,
                        onClick = { selectedTabIndex = index },
                        text = {
                            Text(
                                text = title,
                                fontSize = 12.sp,
                                fontWeight = if (selectedTabIndex == index) FontWeight.Bold else FontWeight.Medium,
                                color = if (selectedTabIndex == index) PlnPrimaryBlue else TextSecondary
                            )
                        },
                        icon = {
                            Icon(
                                imageVector = tabIcons[index],
                                contentDescription = title,
                                tint = if (selectedTabIndex == index) PlnPrimaryBlue else TextSecondary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    )
                }
            }

            // Scrollable Content
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(bottom = 24.dp)
            ) {
                when (selectedTabIndex) {
                    0 -> {
                        // Overview Tab
                        PhaseCardsSection(
                            phaseR = state.phaseR,
                            phaseS = state.phaseS,
                            phaseT = state.phaseT
                        )
                        ThermalCardsSection(
                            thermals = state.thermals,
                            roomThermal = state.roomThermal,
                            onToggleSensorOnline = { id -> viewModel.toggleSensorOnlineStatus(id) }
                        )
                        MLTabSection(mlMetrics = state.mlMetrics)
                    }
                    1 -> {
                        // 3-Phase Details
                        PhaseCardsSection(
                            phaseR = state.phaseR,
                            phaseS = state.phaseS,
                            phaseT = state.phaseT
                        )
                    }
                    2 -> {
                        // ML & Thermal Details
                        ThermalCardsSection(
                            thermals = state.thermals,
                            roomThermal = state.roomThermal,
                            onToggleSensorOnline = { id -> viewModel.toggleSensorOnlineStatus(id) }
                        )
                        MLTabSection(mlMetrics = state.mlMetrics)
                    }
                    3 -> {
                        // Node & Lineage Details
                        NodeTabSection(state = state)
                    }
                }
            }
        }
    }
}
