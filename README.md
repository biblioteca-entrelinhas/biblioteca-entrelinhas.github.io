# Entrelinhas — como publicar sem programar

## Primeira instalação (uma única vez)

1. Extraia o ZIP no computador. Crie um repositório público no GitHub, com a branch `main`.
2. Envie os arquivos e pastas extraídos à raiz do repositório. Não envie o ZIP fechado. Confira se `index.html`, `ACERVO`, `scripts` e `.github/workflows/pages.yml` estão presentes. Se o navegador não enviar a pasta oculta `.github`, use **Add file → Create new file**, digite `.github/workflows/pages.yml` e cole o conteúdo do arquivo correspondente do pacote; clique **Commit changes**.
3. Abra **Settings → Pages**. Em **Source**, selecione **GitHub Actions** (não Deploy from a branch).
4. Abra **Actions → Publicar Entrelinhas → Run workflow → Run workflow**. Se o GitHub solicitar habilitação das Actions, confirme. Aguarde a marca verde. Em Settings → Pages estará o endereço do site.

## Publicar um material

1. No repositório, abra **Code → ACERVO** e escolha a pasta da área desejada: Filosofia, Teologia, Literatura ou Leituras.
2. Abra **Com download** para permitir baixar ou **Sem download** para exibir somente a leitura. Clique **Add file → Upload files**.
3. Arraste o PDF ou TXT para a tela. Use o título desejado como nome do arquivo, por exemplo `Introdução à filosofia.pdf`. Acentos e espaços são aceitos.
4. Clique **Commit changes**. Confirme na branch main, se solicitado.
5. Aguarde a execução em **Actions** ficar verde. Atualize o site. A publicação aparecerá automaticamente.

Não é necessário editar o catálogo, instalar Python ou usar comandos. Para recomendações em Leituras, envie um TXT com o texto da recomendação. PDFs em Leituras aparecem como PDFs. Salve textos preferencialmente em UTF-8. Outros formatos não são publicados automaticamente. O GitHub limita uploads pelo navegador a 25 MiB por arquivo.

## Alterar ou retirar um material

- Substituir: envie um novo arquivo com exatamente o mesmo nome, na mesma pasta, e confirme o commit.
- Renomear: abra o arquivo no GitHub e use a opção de edição/renomeação, quando disponível; alternativamente envie o novo nome e exclua o anterior.
- Excluir: abra o arquivo, escolha o menu de opções e **Delete file**, depois **Commit changes**.

A data exibida corresponde ao último commit que alterou o arquivo. O título vem do nome do arquivo. Autor, descrição e temas ficam vazios nas inserções automáticas. Os materiais de exemplo também estão nas pastas ACERVO e podem ser excluídos da mesma forma.

## Atenção

A subpasta escolhida controla a exibição do botão de download. Para mudar a permissão, envie o arquivo à outra subpasta e exclua o anterior. Isso não impede salvar, copiar ou acessar os arquivos públicos. Nunca envie documentos privados ou sem autorização. Excluir um arquivo não apaga o histórico Git. A conversão Sans AI não é automática. Não existe gerenciador no site nem nos arquivos-fonte. Apenas colaboradores com permissão de escrita no repositório podem alterar o acervo. Se uma publicação falhar, consulte Actions; o site anterior permanece até uma publicação bem-sucedida.
