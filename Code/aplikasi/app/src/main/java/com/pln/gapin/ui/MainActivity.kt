package com.pln.gapin.ui

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Assessment
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Memory
import androidx.compose.material.icons.filled.Thermostat
import androidx.compose.material3.*
import androidx.compose.runtime.*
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
                    Column {
                        Text(
                            text = "GAPIN SCADA Mobile",
                            color = TextPrimary,
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp
                        )
                        Text(
                            text = "Sistem Pemantauan Gardu PLN",
                            color = TextSecondary,
                            fontSize = 11.sp
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = DarkBackground)
            )
        },
        containerColor = DarkBackground
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            HeaderPanel(
                state = state,
                onToggleSimulated = { viewModel.toggleSimulationMode() }
            )

            // Tab Row
            TabRow(
                selectedTabIndex = selectedTabIndex,
                containerColor = DarkSurface,
                contentColor = PlnLightBlue,
                divider = { Divider(color = DarkCard) }
            ) {
                tabTitles.forEachIndexed { index, title ->
                    Tab(
                        selected = selectedTabIndex == index,
                        onClick = { selectedTabIndex = index },
                        text = {
                            Text(
                                text = title,
                                fontSize = 12.sp,
                                fontWeight = if (selectedTabIndex == index) FontWeight.Bold else FontWeight.Normal,
                                color = if (selectedTabIndex == index) PlnLightBlue else TextSecondary
                            )
                        },
                        icon = {
                            Icon(
                                imageVector = tabIcons[index],
                                contentDescription = title,
                                tint = if (selectedTabIndex == index) PlnLightBlue else TextSecondary,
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
                        // Overview Tab: Show 3-Phase + Thermal + ML Summary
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
