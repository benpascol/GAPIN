package com.pln.gapin.data

data class PhaseData(
    val phaseName: String,
    val voltage: Double,     // V
    val current: Double,     // A
    val powerFactor: Double, // 0.0 - 1.0
    val activePower: Double  // kW
)

data class ThermalData(
    val sensorId: String,
    val location: String,
    val temperature: Double, // Celsius
    val status: String,       // "NORMAL", "WARNING", "CRITICAL", "OFFLINE", "SENSOR_ERROR"
    val isOnline: Boolean = true,
    val sensorType: String = "CABLE_IR" // "CABLE_IR" or "ROOM_AMBIENT"
)

data class RoomThermalData(
    val sensorId: String = "TH-01-AMB",
    val location: String = "Suhu Ruang Panel Gardu",
    val temperature: Double = 29.4,
    val status: String = "NORMAL",
    val isOnline: Boolean = true,
    val sourceSensor: String = "Sensor IR Fasa R (Ambient Channel)"
)

data class MLMetrics(
    val anomalyScore: Double,      // 0.0 - 1.0
    val loadStatus: String,        // "NORMAL_LOAD", "PEAK_LOAD", "OVERLOAD"
    val forecastLoadKw: Double,
    val healthIndex: Int,          // 0 - 100%
    val recommendation: String
)

data class NodeInfo(
    val nodeId: String = "GAPIN-SUBSTATION-01",
    val location: String = "Gardu Distribusi PLN GD-302",
    val ipAddress: String = "192.168.1.105",
    val rs485Status: String = "ONLINE (9600 8N1)",
    val modbusAddress: Int = 1,
    val uptimeSeconds: Long = 84920L,
    val lastUpdate: String = "Just Now"
)

data class GapinTelemetryState(
    val isSimulated: Boolean = true,
    val isConnected: Boolean = true,
    val nodeInfo: NodeInfo = NodeInfo(),
    val phaseR: PhaseData = PhaseData("Phase R (Ua)", 233.1, 12.4, 0.95, 2.74),
    val phaseS: PhaseData = PhaseData("Phase S (Ub)", 231.8, 11.8, 0.93, 2.54),
    val phaseT: PhaseData = PhaseData("Phase T (Uc)", 234.5, 12.9, 0.96, 2.90),
    val thermals: List<ThermalData> = listOf(
        ThermalData("TH-01", "Kabel Fasa R", 34.2, "NORMAL", isOnline = true, sensorType = "CABLE_IR"),
        ThermalData("TH-02", "Kabel Fasa S", 36.8, "NORMAL", isOnline = true, sensorType = "CABLE_IR"),
        ThermalData("TH-03", "Kabel Fasa T", 35.1, "NORMAL", isOnline = true, sensorType = "CABLE_IR")
    ),
    val roomThermal: RoomThermalData = RoomThermalData(),
    val mlMetrics: MLMetrics = MLMetrics(
        anomalyScore = 0.08,
        loadStatus = "NORMAL_LOAD",
        forecastLoadKw = 8.45,
        healthIndex = 96,
        recommendation = "Kondisi peralatan normal. Tidak ada tindakan pemeliharaan yang diperlukan."
    ),
    val rawJsonCanonical: String = ""
)
