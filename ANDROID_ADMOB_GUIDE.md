# Guia Android Studio + Google AdMob — VAGAS MUNDE

Este projeto continua sendo **100% compatível com a versão web atual**, e agora possui uma **camada de compatibilidade web/nativa segura** pronta para gerar a versão Android via **Capacitor** e integrar o **Google Mobile Ads SDK (AdMob)**.

> **Importante:** Nenhum ID real de produção foi colocado no código. Durante o desenvolvimento, o serviço usa **exclusivamente os IDs oficiais de teste do Google** (`developers.google.com/admob/android/test-ads`). No navegador (web), todas as chamadas de anúncio são ignoradas com segurança (`web-noop`).

---

## Arquivos preparados no projeto

- `capacitor.config.json` — configuração base do app Android (`appId`: `br.com.vagasmunde.app`, `webDir`: `dist`, cores `#0B3D2E`).
- `src/types/admob.ts` — contratos TypeScript da ponte Capacitor/AdMob.
- `src/lib/platform.ts` — detector seguro de plataforma (`web`, `android`, `ios`) e função `resolveApiUrl`.
- `src/lib/admobService.ts` — serviço seguro do Google AdMob (modo teste obrigatório em desenvolvimento; sem fallback fictício em produção).
- `src/components/AdBannerSlot.tsx` — componente pronto para ancorar banners no Android sem alterar nada na versão web.
- `.env.example` — variáveis opcionais `VITE_API_BASE_URL` e `VITE_ADMOB_TEST_MODE="true"`.

---

## Pré-requisitos na sua máquina

1. **Node.js 20+** instalado.
2. **Android Studio** (versão estável mais recente) com:
   - Android SDK Platform (API 34 ou 35)
   - Android SDK Build-Tools
   - Android Emulator (ou celular Android físico com *Depuração USB* ativada)
3. **JDK 17 ou 21** (o próprio Android Studio já traz o JBR compatível).

---

## Passo 1 — Instalar Capacitor e criar a pasta `android/`

Na pasta raiz do projeto (no seu computador), execute:

```bash
npm install @capacitor/core @capacitor/android @capacitor-community/admob
npm install -D @capacitor/cli
npm run build
npx cap add android
npx cap sync android
```

---

## Passo 2 — Configurar o `AndroidManifest.xml` com o App ID de TESTE

Abra o arquivo gerado em:
`android/app/src/main/AndroidManifest.xml`

Garanta a permissão de internet e adicione **dentro de `<application>`** o metadado oficial de **teste** do Google AdMob:

```xml
<uses-permission android:name="android.permission.INTERNET" />

<application ...>
    <!-- App ID OFICIAL DE TESTE do Google AdMob (somente desenvolvimento) -->
    <meta-data
        android:name="com.google.android.gms.ads.APPLICATION_ID"
        android:value="ca-app-pub-3940256099942544~3347511713" />
</application>
```

> Nunca substitua pelo ID real enquanto estiver testando no emulador ou clicando nos banners para evitar bloqueio por tráfego inválido.

---

## Passo 3 — Configurar Firebase para Android (sem apagar nada)

Para que o Login com Google e as funções do Firebase funcionem dentro do APK:

1. No **Firebase Console**, mantenha o mesmo projeto e o mesmo banco Firestore existentes.
2. Adicione um app **Android** com o nome de pacote: `br.com.vagasmunde.app`.
3. Adicione as impressões digitais **SHA-1** e **SHA-256** de debug (obtidas no terminal dentro de `android/`):
   ```bash
   ./gradlew signingReport
   ```
4. Baixe o arquivo `google-services.json` e coloque em `android/app/google-services.json` (**não suba chaves privadas para repositórios públicos**).

---

## Passo 4 — Apontar o backend (se usar `/api/admin/verify` no APK)

No `.env` local antes de rodar `npm run build` para o Android:

```env
VITE_API_BASE_URL="https://SUA-URL-HTTPS-DO-BACKEND"
VITE_ADMOB_TEST_MODE="true"
```

E lembre-se de configurar CORS no servidor Express para aceitar a origem `https://localhost` usada pelo Capacitor no Android.

---

## Passo 5 — Abrir e testar no Android Studio

1. Sempre que alterar código web, gere o build e sincronize:
   ```bash
   npm run build
   npx cap sync android
   ```
2. Abra o projeto nativo no Android Studio:
   ```bash
   npx cap open android
   ```
3. Aguarde a sincronização do Gradle terminar.
4. Escolha um emulador Android ou celular físico conectado via USB.
5. Clique em **Run (▶)** para compilar e instalar o app.
6. Para validar anúncios de teste no Android Studio:
   - Abra a aba **Logcat** e filtre por `Ads`.
   - Em emuladores, os anúncios oficiais de teste aparecem automaticamente com o selo **Test Ad**.
   - Em celular físico, copie o hash exibido no Logcat (`setTestDeviceIds`) e passe em `testDeviceIds` ao chamar `initializeAdMob`.

---

## Passo 6 — O que ainda falta fazer antes de publicar com anúncios reais

- [ ] Instalar os pacotes Capacitor e gerar a pasta `android/` na máquina com Android Studio.
- [ ] Compilar, instalar e testar os banners de teste em emulador/dispositivo real.
- [ ] Registrar o app Android no Firebase Console (package name + SHA-1/SHA-256).
- [ ] Implementar o consentimento de privacidade (Google UMP SDK / LGPD) antes de veicular anúncios reais.
- [ ] Definir onde o componente `AdBannerSlot` será montado nas telas (ex.: Home, Categorias, Detalhes da vaga) sem cobrir a barra inferior.
- [ ] Atualizar `src/lib/adminService.ts` para usar `resolveApiUrl('/api/admin/verify')` quando o app rodar empacotado com backend externo.
- [ ] Cadastrar os **IDs reais** do Google AdMob na **Central de Monetização** (e substituir o `APPLICATION_ID` no `AndroidManifest.xml`).
- [ ] Mudar `VITE_ADMOB_TEST_MODE="false"` **somente** no build final de produção (`.aab`).
- [ ] Publicar `app-ads.txt` no domínio público do VAGAS MUNDE após aprovar o app na Google Play Store.
