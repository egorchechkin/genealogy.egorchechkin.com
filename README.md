# genealogy.egorchechkin.com

Закрытый семейный сайт: вход через карту Российской империи и история ветви Лейбовичей.
Статический сайт без сборки: GSAP + ScrollTrigger, свои шрифты в `fonts/`.

Не индексируется: `robots.txt` закрывает всё, `_headers` отдаёт `X-Robots-Tag: noindex`,
в `index.html` стоит `<meta name="robots" content="noindex">`.

## Размещение (Cloudflare Pages, как egorchechkin.com)

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → этот репозиторий.
2. Framework preset: None, build command пустой, output directory `/`.
3. Custom domains → `genealogy.egorchechkin.com`.
4. Доступ только для семьи: Zero Trust → Access → Applications → Self-hosted,
   домен `genealogy.egorchechkin.com`, политика Allow по списку e-mail (вход по коду на почту).

## Важно

- Живые люди: без документов, номеров, адресов и здоровья.
- Лицензии шрифтов TT Tsars A, Praho Pro и TT Commons не подтверждены: репозиторий только приватный.
- Сайт собирается из прототипа скриптом `theme.py` + `deploy.py`; руками файлы здесь не правятся.
