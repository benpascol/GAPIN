package com.pln.gapin.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val PlnLightColorScheme = lightColorScheme(
    primary = PlnPrimaryBlue,
    onPrimary = Color.White,
    primaryContainer = PlnYellow,
    onPrimaryContainer = TextPrimary,
    secondary = PlnBlue,
    onSecondary = Color.White,
    background = LightBackground,
    onBackground = TextPrimary,
    surface = LightSurface,
    onSurface = TextPrimary,
    surfaceVariant = LightCardSubtle,
    onSurfaceVariant = TextSecondary
)

@Composable
fun GapinTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = PlnLightColorScheme,
        content = content
    )
}
