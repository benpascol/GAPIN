package com.pln.gapin.data

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.gson.GsonBuilder
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.random.Random

class GapinViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(GapinTelemetryState())
    val uiState: StateFlow<GapinTelemetryState> = _uiState.asStateFlow()

    private val gson = GsonBuilder().setPrettyPrinting().create()

    init {
        startSimulationEngine()
    }

    fun selectGardu(gardu: GarduItem) {
        _uiState.update { currentState ->
            val updatedNodeInfo = currentState.nodeInfo.copy(
                nodeId = gardu.id,
                nodeName = gardu.name,
                ulp = gardu.ulp,
                location = gardu.location,
                feeder = gardu.feeder,
                ctRatio = gardu.ctRatio
            )
            currentState.copy(
                selectedGardu = gardu,
                nodeInfo = updatedNodeInfo
            )
        }
    }

    fun toggleSimulationMode() {
        _uiState.update { currentState ->
            currentState.copy(isSimulated = !currentState.isSimulated)
        }
    }

    fun setMqttConnectionState(connected: Boolean) {
        _uiState.update { currentState ->
            currentState.copy(isConnected = connected)
        }
    }

    fun toggleSensorOnlineStatus(sensorId: String) {
        _uiState.update { currentState ->
            if (sensorId == "TH-01-AMB") {
                val currentRoom = currentState.roomThermal
                val updatedIsOnline = !currentRoom.isOnline
                val newStatus = if (!updatedIsOnline) "OFFLINE" else if (currentRoom.temperature > 40) "WARNING" else "NORMAL"
                currentState.copy(
                    roomThermal = currentRoom.copy(
                        isOnline = updatedIsOnline,
                        status = newStatus
                    )
                )
            } else {
                val updatedThermals = currentState.thermals.map { item ->
                    if (item.sensorId == sensorId) {
                        val updatedIsOnline = !item.isOnline
                        val newStatus = if (!updatedIsOnline) "OFFLINE" else if (item.temperature > 50) "WARNING" else "NORMAL"
                        item.copy(isOnline = updatedIsOnline, status = newStatus)
                    } else item
                }
                val th01Online = updatedThermals.find { it.sensorId == "TH-01" }?.isOnline ?: true
                val currentRoom = currentState.roomThermal
                val updatedRoom = if (!th01Online) {
                    currentRoom.copy(isOnline = false, status = "OFFLINE")
                } else currentRoom

                currentState.copy(
                    thermals = updatedThermals,
                    roomThermal = updatedRoom
                )
            }
        }
    }

    private fun startSimulationEngine() {
        viewModelScope.launch {
            while (true) {
                if (_uiState.value.isSimulated) {
                    generateSimulatedTelemetry()
                }
                delay(1000L) // Update every 1 second
            }
        }
    }

    private fun generateSimulatedTelemetry() {
        val now = SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date())
        
        // Voltage 225V - 238V with small noise
        val vR = 230.0 + Random.nextDouble(-3.5, 4.2)
        val vS = 230.0 + Random.nextDouble(-4.0, 3.8)
        val vT = 231.0 + Random.nextDouble(-3.0, 4.5)

        // Current 10A - 15A
        val iR = 12.0 + Random.nextDouble(-1.2, 1.8)
        val iS = 11.5 + Random.nextDouble(-1.0, 1.5)
        val iT = 12.8 + Random.nextDouble(-1.4, 2.0)

        // Power factor
        val pfR = 0.94 + Random.nextDouble(-0.02, 0.03)
        val pfS = 0.93 + Random.nextDouble(-0.02, 0.04)
        val pfT = 0.95 + Random.nextDouble(-0.02, 0.02)

        val kwR = (vR * iR * pfR) / 1000.0
        val kwS = (vS * iS * pfS) / 1000.0
        val kwT = (vT * iT * pfT) / 1000.0

        // Thermals
        val t1 = 34.0 + Random.nextDouble(-0.5, 1.2)
        val t2 = 36.5 + Random.nextDouble(-0.8, 1.5)
        val t3 = 35.0 + Random.nextDouble(-0.6, 1.1)

        // Room Temperature (Ambient derived from Sensor IR Fasa R)
        val tRoom = 29.2 + Random.nextDouble(-0.4, 0.8)

        val currentThermals = _uiState.value.thermals
        val th1Online = currentThermals.getOrNull(0)?.isOnline ?: true
        val th2Online = currentThermals.getOrNull(1)?.isOnline ?: true
        val th3Online = currentThermals.getOrNull(2)?.isOnline ?: true

        val currentRoom = _uiState.value.roomThermal
        val roomOnline = th1Online && currentRoom.isOnline

        val anomalyScore = Random.nextDouble(0.04, 0.12)
        val healthIndex = if (anomalyScore < 0.2) 96 else 80

        val canonicalMap = mapOf(
            "node_id" to _uiState.value.selectedGardu.id,
            "gardu_name" to _uiState.value.selectedGardu.name,
            "ulp" to _uiState.value.selectedGardu.ulp,
            "location" to _uiState.value.selectedGardu.location,
            "timestamp" to System.currentTimeMillis(),
            "telemetry" to mapOf(
                "phase_r" to mapOf("v" to String.format("%.2f", vR), "i" to String.format("%.2f", iR), "kw" to String.format("%.2f", kwR)),
                "phase_s" to mapOf("v" to String.format("%.2f", vS), "i" to String.format("%.2f", iS), "kw" to String.format("%.2f", kwS)),
                "phase_t" to mapOf("v" to String.format("%.2f", vT), "i" to String.format("%.2f", iT), "kw" to String.format("%.2f", kwT))
            ),
            "thermals" to mapOf(
                "cable_r" to if (th1Online) String.format("%.1f", t1) else "OFFLINE",
                "cable_s" to if (th2Online) String.format("%.1f", t2) else "OFFLINE",
                "cable_t" to if (th3Online) String.format("%.1f", t3) else "OFFLINE",
                "room" to if (roomOnline) String.format("%.1f", tRoom) else "OFFLINE"
            ),
            "ml" to mapOf("anomaly_score" to anomalyScore, "health" to healthIndex)
        )

        val jsonCanonicalStr = gson.toJson(canonicalMap)

        _uiState.update { currentState ->
            currentState.copy(
                phaseR = PhaseData("Phase R (Ua)", vR, iR, pfR.coerceIn(0.0, 1.0), kwR),
                phaseS = PhaseData("Phase S (Ub)", vS, iS, pfS.coerceIn(0.0, 1.0), kwS),
                phaseT = PhaseData("Phase T (Uc)", vT, iT, pfT.coerceIn(0.0, 1.0), kwT),
                thermals = listOf(
                    ThermalData("TH-01", "Kabel Fasa R", t1, if (!th1Online) "OFFLINE" else if (t1 > 50) "WARNING" else "NORMAL", isOnline = th1Online, sensorType = "CABLE_IR"),
                    ThermalData("TH-02", "Kabel Fasa S", t2, if (!th2Online) "OFFLINE" else if (t2 > 50) "WARNING" else "NORMAL", isOnline = th2Online, sensorType = "CABLE_IR"),
                    ThermalData("TH-03", "Kabel Fasa T", t3, if (!th3Online) "OFFLINE" else if (t3 > 50) "WARNING" else "NORMAL", isOnline = th3Online, sensorType = "CABLE_IR")
                ),
                roomThermal = RoomThermalData(
                    sensorId = "TH-01-AMB",
                    location = "Suhu Ruang Panel Gardu",
                    temperature = tRoom,
                    status = if (!roomOnline) "OFFLINE" else if (tRoom > 40) "WARNING" else "NORMAL",
                    isOnline = roomOnline,
                    sourceSensor = "Sensor IR Fasa R (Ambient Channel)"
                ),
                mlMetrics = currentState.mlMetrics.copy(
                    anomalyScore = anomalyScore,
                    forecastLoadKw = (kwR + kwS + kwT) * 1.1,
                    healthIndex = healthIndex
                ),
                nodeInfo = currentState.nodeInfo.copy(lastUpdate = now),
                rawJsonCanonical = jsonCanonicalStr
            )
        }
    }
}
