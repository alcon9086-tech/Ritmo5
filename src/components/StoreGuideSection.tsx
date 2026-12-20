import { useState } from 'react';
import { ChevronDown, ChevronUp, Smartphone } from 'lucide-react';

export function StoreGuideSection() {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <div className="flex items-center gap-3">
          <Smartphone className="h-5 w-5 text-[#C2410C]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Guía de publicación Android e iOS
            </h2>
            <p className="text-xs text-slate-500">
              Empaquetado APK/AAB, compilación iOS y pruebas de notificaciones nativas
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="mt-5 space-y-5 border-t border-slate-100 pt-5 text-sm leading-relaxed text-slate-700">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              1. Arquitectura actual (PWA) y paso a tiendas
            </h3>
            <p className="mt-1">
              Ritmo5 funciona como una Progressive Web App instalable con Service Worker y caché
              sin conexión. Para publicarla en <strong>Google Play Store</strong> y{' '}
              <strong>Apple App Store</strong> con notificaciones locales con la app cerrada, puedes
              envolver este mismo proyecto con <strong>Capacitor</strong> (recomendado para conservar
              el 100% de la interfaz y lógica) o portar los módulos puros en{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
                src/utils/
              </code>{' '}
              a React Native + Expo.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              2. Generar APK / AAB para Android (Capacitor)
            </h3>
            <pre className="mt-2 overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
{`npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/local-notifications
npx cap init Ritmo5 app.ritmo5.entrenamiento --web-dir dist
npx cap add android
npx cap sync android
npx cap open android
# En Android Studio: Build -> Generate Signed Bundle / APK (AAB para Play Store)`}
            </pre>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              3. Compilar para iOS (Apple App Store)
            </h3>
            <pre className="mt-2 overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
{`npm install @capacitor/ios
npx cap add ios
npx cap sync ios
npx cap open ios
# En Xcode: configura tu Apple Developer Team, Signing & Capabilities
# Product -> Archive -> Distribute App -> App Store Connect`}
            </pre>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              4. Notificaciones locales con la app cerrada
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              <li>
                <strong>En navegador/PWA</strong>: Usa la API Notification + Service Worker mientras
                el dispositivo mantiene el permiso concedido.
              </li>
              <li>
                <strong>En Android nativo</strong>: Con{' '}
                <code className="rounded bg-slate-100 px-1 font-mono text-xs">
                  @capacitor/local-notifications
                </code>{' '}
                o <code className="rounded bg-slate-100 px-1 font-mono text-xs">expo-notifications</code>,
                programa un trigger semanal por cada día (Lun–Vie) usando{' '}
                <code className="rounded bg-slate-100 px-1 font-mono text-xs">AlarmManager</code>;
                solicita el permiso <code className="rounded bg-slate-100 px-1 font-mono text-xs">POST_NOTIFICATIONS</code> en Android 13+.
              </li>
              <li>
                <strong>En iOS nativo</strong>: Usa <code className="rounded bg-slate-100 px-1 font-mono text-xs">UNCalendarNotificationTrigger</code>{' '}
                con repetición por día de la semana (lunes=2 a viernes=6 en Apple Calendar). Prueba
                siempre en dispositivo físico bloqueado a +2 minutos desde la hora actual.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              5. Requisitos de cuentas y publicación
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              <li>Google Play Console (pago único de 25 USD) + archivo AAB firmado y política de privacidad.</li>
              <li>Apple Developer Program (99 USD/año) + Xcode en macOS + capturas para iPhone 6.7” y 6.1”.</li>
              <li>Sincronización en la nube opcional: conecta Firebase Authentication + Firestore o Supabase para cuentas entre dispositivos.</li>
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
