# Melchizedek Toteng | Portfolio

My personal portfolio brings together my experience in software engineering, business analysis, and technology delivery. It includes case studies from my professional and freelance work, personal projects, and a blog about what I’m building and learning.

## Hosting

https://meltoteng.github.io/_pfolio/

## Smart Basket preview downloads

Attach `SmartBasket-Preview-1.1.apk` to a public release tagged `v1.1-preview` in `MelToteng/smart-basket`. The Smart Basket portfolio page enables its APK button when GitHub reports the uploaded release asset.

Read the APK's `download_count` from the release asset metadata in PowerShell:

```powershell
(Invoke-RestMethod https://api.github.com/repos/MelToteng/smart-basket/releases/tags/v1.1-preview).assets |
    Where-Object name -eq 'SmartBasket-Preview-1.1.apk' |
    Select-Object name, download_count
```

This counts downloads of the GitHub asset from any referring page. It does not count unique people or installations.
