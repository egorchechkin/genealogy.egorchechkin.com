# genealogy.egorchechkin.com

Закрытый семейный сайт: вход через карту Российской империи и история ветви Лейбовичей.
Статический сайт без сборки: GSAP + ScrollTrigger, свои шрифты в `site/fonts/`.
Всё, что отдаётся посетителям, лежит в `site/`.

Не индексируется: `robots.txt` закрывает всё, `_headers` отдаёт `X-Robots-Tag: noindex`,
в `index.html` стоит `<meta name="robots" content="noindex">`.

## Размещение (Cloudflare Workers, как egorchechkin.com)

1. Cloudflare → Compute → Workers & Pages → Create application → From Git repository → этот репозиторий.
2. Build command пустой, deploy command `npx wrangler deploy` (по умолчанию).
   Настройки берутся из `wrangler.jsonc`: файлы из `site/`, домен `genealogy.egorchechkin.com`
   подключается сам при деплое. Каждый пуш в `main` выкатывается автоматически.
3. Доступ только для семьи: Zero Trust → Access → Applications → Self-hosted,
   домен `genealogy.egorchechkin.com`, политика Allow по списку e-mail (вход по коду на почту).

## Важно

- Живые люди: без документов, номеров, адресов и здоровья.
- Лицензии шрифтов TT Tsars A, Praho Pro и TT Commons не подтверждены: держать репозиторий приватным.
- Сайт собирается из прототипа скриптом `theme.py` + `deploy.py`; руками файлы здесь не правятся.
