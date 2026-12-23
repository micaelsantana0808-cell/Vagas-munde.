# Como gerar o APK Android do VAGAS MUNDE só pelo celular (sem PC)

Este guia foi feito para quem usa **apenas um celular Android com navegador** e **não tem computador** para instalar o Android Studio.

> **Segurança:** O fluxo preparado **não publica** na Google Play Store, **não ativa anúncios reais**, **não altera o Firebase** e usa **somente o App ID oficial de teste do Google AdMob** (`ca-app-pub-3940256099942544~3347511713`) no APK de teste.

---

## Serviços externos necessários

1. **Conta no GitHub (gratuita)** — para guardar o código e compilar o APK na nuvem pelo **GitHub Actions** direto no navegador do celular.
2. **Firebase Console (já existente)** — só quando você quiser adicionar o arquivo `google-services.json` e o SHA-1/SHA-256 para login nativo do Google no APK.
3. **Alternativa opcional ao GitHub Actions: Codemagic** — serviço visual de compilação Android em nuvem que também conecta ao GitHub pelo navegador (tem plano gratuito limitado).
4. **Google AdMob** — apenas **no futuro**, quando você quiser trocar o modo teste por anúncios reais após validar o app.

---

## Passo a passo simples pelo navegador do celular

### 1. Envie o projeto para o GitHub
- Crie uma conta gratuita em `github.com` (ou entre na sua conta).
- Crie um repositório **privado** chamado `vagas-munde`.
- Envie os arquivos deste projeto para o repositório (incluindo a pasta `.github/workflows/android-debug-apk.yml`, `capacitor.config.json` e todo o código existente).

### 2. Rode a compilação na nuvem (GitHub Actions)
- No navegador do celular, abra o seu repositório no GitHub.
- Toque na aba **Actions**.
- Se o GitHub pedir, toque para habilitar os workflows.
- Na lista, escolha **Gerar APK Android de Teste (Nuvem)**.
- Toque em **Run workflow** e deixe o campo `api_base_url` **em branco** (pois o VAGAS MUNDE usa Firebase diretamente).
- Confirme em **Run workflow**.

### 3. Aguarde e baixe o APK de teste
- A nuvem do GitHub vai instalar tudo e compilar o Android automaticamente (leva cerca de **5 a 10 minutos**).
- Quando aparecer o ícone **verde (sucesso)**, toque na execução concluída.
- Role até a seção **Artifacts** e toque em **`vagas-munde-android-debug-teste`** para baixar o arquivo `.zip`.
- Descompacte o `.zip` no celular usando o gerenciador de arquivos e instale o `app-debug.apk` (o Android pedirá permissão para instalar apps do navegador/gerenciador).

### 4. (Opcional) Ativar `google-services.json` sem expor segredos
Se precisar do login nativo Google no APK instalado:
- No **Firebase Console**, mantenha o mesmo projeto e adicione um app Android com pacote `br.com.vagasmunde.app`.
- Baixe o `google-services.json`, converta para Base64 e salve no GitHub em **Settings → Secrets and variables → Actions** com o nome **`ANDROID_GOOGLE_SERVICES_JSON_BASE64`**.
- Não coloque chaves privadas diretamente no código.

---

## O que este APK de teste faz (e o que NÃO faz)

- **Faz:** abre o VAGAS MUNDE como aplicativo Android, mantém o Firebase intacto e já sai preparado com o plugin do Capacitor e o **App ID oficial de teste** do Google AdMob.
- **NÃO faz:** não publica na Google Play Store, não ativa anúncios reais, não gera receita falsa e não altera a versão web que já funciona.

---

## Próximos passos só quando você já tiver testado o APK

- Testar todas as telas, cadastro de empresas, envio/aprovação de vagas e login no celular.
- Se quiser anúncios reais no futuro: criar as unidades no Google AdMob, inserir os IDs reais na **Central de Monetização**, configurar consentimento de privacidade (LGPD/UMP), trocar `VITE_ADMOB_TEST_MODE` para `"false"` e gerar um pacote assinado **`.aab`** para enviar à Google Play Console (e publicar `app-ads.txt` no domínio público).
