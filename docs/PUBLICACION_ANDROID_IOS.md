# Ritmo5 — Guía de compilación y publicación en Android e iOS

## 1. Ejecutar localmente (Web / PWA)

```bash
npm install
npm run dev
```

Compilar para producción:

```bash
npm run build
```

## 2. Empaquetar como app nativa Android e iOS (Capacitor)

```bash
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios @capacitor/local-notifications
npx cap init Ritmo5 app.ritmo5.entrenamiento --web-dir dist
npx cap add android
npx cap add ios
npx cap sync
```

### Android (APK / AAB para Google Play Store)
```bash
npx cap open android
```
1. En `android/app/src/main/AndroidManifest.xml`, verifica el permiso:
   ```xml
   <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
   <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
   ```
2. En Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle (AAB)**.
3. Sube el `.aab` a **Google Play Console** (cuenta única de 25 USD) con tu política de privacidad, capturas e ícono 512×512 (`public/pwa-512x512.png`).

### iOS (Apple App Store)
```bash
npx cap open ios
```
1. En Xcode (requiere macOS y Apple Developer Program de 99 USD/año), selecciona tu **Team** en *Signing & Capabilities*.
2. Activa la capacidad *Background Modes* si deseas sincronización remota y verifica el texto de permiso de notificaciones.
3. Selecciona **Product → Archive → Distribute App → App Store Connect**.

## 3. Notificaciones locales con la aplicación cerrada

La lógica pura de fechas, días seleccionados (Lun–Vie) y horas locales está aislada en `src/utils/notifications.ts`.

Al compilar con Capacitor (`@capacitor/local-notifications`):
- Programa una notificación semanal por cada día elegido (`1=Lun` … `5=Vie`):
  - **Android**: `on: { weekday: dayIndex + 1, hour, minute }` (en Android/iOS Calendar, domingo=1, lunes=2 … viernes=6).
  - **iOS**: `UNCalendarNotificationTrigger` automático con `repeats: true`.
- Para probar en ambos sistemas:
  1. Configura la hora de entrenamiento a **+2 minutos** de la hora local actual en el dispositivo.
  2. Concede el permiso de notificaciones.
  3. **Cierra completamente la aplicación** (deslízala desde apps recientes) y bloquea la pantalla.
  4. Verifica que llegue el aviso: `"¡Es hora de entrenar! Tu rutina de hoy está lista."`.

## 4. Sincronización en la nube (opcional)

Este proyecto utiliza almacenamiento local cifrado (`localStorage` + Web Crypto SHA-256) porque se omitió la conexión automática a Firebase. Si deseas cuentas sincronizadas entre múltiples dispositivos, puedes habilitar:
- **Firebase Authentication + Cloud Firestore** (recomendado con `@capacitor-firebase/authentication`), o
- **Supabase Auth + Postgres** con Row Level Security.
