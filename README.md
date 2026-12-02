# Carneiro Tennis

App de torneios de tênis infantil (web + futuro APK), feito a partir do Altri Tennis. Firebase no plano gratuito (Spark).

- **Contas:** o responsável (maior de 18) cria a conta com e-mail/Google e cadastra os filhos na aba **Família**. A criança entra em **"Sou atleta"** com usuário e senha (por baixo: `usuario@atleta.carneirotennis.app`, criado por um app secundário do Firebase sem deslogar o responsável).
- **Proteção:** criança só vê e curte; não posta, não comenta, não aparece na busca. No app aparece "Nome S."; nome completo e nascimento ficam no documento privado `family/{uid do responsável}`.
- **Torneios:** inscrição feita pelo responsável em nome do atleta (`going/{post}__{atleta}` com `by`), duplas confirmadas pelo responsável do parceiro, categorias filtradas pelo sexo do atleta, chaves, placar ao vivo, álbum, patrocinadores, YouTube.
- **Ranking:** pontos pela fase alcançada em cada torneio, por categoria e temporada.
- **Sem:** marcação de quadras, classificados, jogos lançados pelos usuários, seguir pessoas.

## Para ligar ao Firebase
1. Criar projeto novo no Firebase (Spark), ativar Authentication (E-mail/senha e Google) e Cloud Firestore.
2. Colar a configuração em `public/firebase-config.js`.
3. Publicar `firestore.rules` (um texto só) no console.
4. Criar `admins/{seu uid}` no Firestore para virar administrador.
