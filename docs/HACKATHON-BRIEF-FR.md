# Hackathon Madison Avenue (localhost:nyc × Plug and Play), ven. 11/12/2026
Lieu : Project Farmhouse, 76 E 13th St, NYC. Discord : https://discord.gg/pQ4n34ukm
Page : https://localhost-nyc.com/hackathons/madison-avenue-the-media-and-advertising-hackathon-powered-b

## Horaires (ET)
10:30 hacking · 13:00 déjeuner · **16:00 RENDU (aucun retard)** · 16:15 jury · 17:30 top 5 démo live · 18:00 résultats

## Règles
- Base44 obligatoire (app construite dessus) ET Oasis au cœur du produit. VEED optionnel.
- Équipes 1 à 4, en personne, tout construit le jour même. Outils IA autorisés, idée = la nôtre.
- Rendu : lien app Base44 publiée OU repo GitHub public.

## Tracks (un gagnant par track)
1. Agents Buy Media : un brief → agents qui planifient, négocient, achètent → plan de campagne.
2. Ads After Search : faire apparaître les marques dans ChatGPT, réponses IA, agents shopping.
3. Save the Publisher : nouveaux revenus pour éditeurs, newsletters, streamers quand l'IA prend le trafic.
4. The Creative Department : pubs IA avec garde-fous de marque et preuve de performance.

## Jury (chaque critère /5, 25 % chacun)
Design · Originalité (seule l'IA peut le faire) · Exécution technique (live, vraies données, pas de maquette, Base44+Oasis vraiment utilisés) · Exécution business (client réel, marché, modèle de revenus)

## Prix
1er : 1 000 $ · Meilleur usage d'Oasis : 500 $ + 1 000 $ de crédits Oasis · Meilleur usage de VEED : crédits · Best Content (post LinkedIn live avant 16:00, taguer Plug and Play, Base44, localhost:nyc, Somya Gupta, Olivia Iarmak) : 150 $

## Formulaire de rendu
Nom du projet, track, équipe, description de 50 à 300 mots, vidéo démo (Loom), lien Base44, « comment Base44 et Oasis travaillent », SDK utilisés ; optionnel : GitHub, lien LinkedIn, image de couverture.

## Codes
- Base44 Builder : PLUGNPLAYXBASE44-7C891099F9D7ADF1
- VEED API : VEEDMADISONHACK (25 $) · VEED AI : HACKNYC2026

## Gagnants passés (recherche du 11/12, 11 h ET)
- AI Tinkerers NYC, 1re place : Labster Claw, des agents qui coordonnent un labo (planning, commandes, réservations, analyse) dans un chat de groupe (XMTP/Convos). 3e place : ConvoStation, des agents qui se forment entre eux dans un chat de groupe sécurisé.
- Horizon Media × Google (10 000 $) : Synth Solutions, des messages de campagne adaptés à chaque segment d'audience par LLM, sur les outils du sponsor.
- Higgsfield Adathon : AI-R Studio, une pub IA drôle et consciente d'elle-même.
- Points communs : outils du sponsor au centre, vrai problème d'un vrai client, démo prête à servir, des agents qui travaillent dans un chat de groupe (= exactement Oasis).

## État au 11/12, 12 h 21 ET
- L'équipe a choisi « My Guy » (track 02) : un agent vocal (Vapi) appelle l'artisan, publie des pages citables par l'IA, mesure avant/après (Perplexity). Démo : M&T Plumbing, 120 E 13th St. Plan complet : Drive, dossier 1LG9Nc5bNS2eImBLet0tJasH_kQ9rj_Mt, « My Guy - HANDOFF.md ». Seth pilote Base44 et part à 16 h.
- Risque majeur : Oasis n'y est qu'en « stretch », alors que la règle l'exige au cœur du produit.
- Proposition à Marceau : prendre en charge Oasis (agents de back-office : Strategist, Copywriter, Critic, Visibility monitor) + le cerveau marketing (AGENTS.md) branché sur generateContent.
- Base44 et Oasis pas encore authentifiés dans Claude Code.

## Oasis, 12 h 45
- Coéquipiers créés sur joinoasis.com (compte de Marceau, connecté dans Brave) : Visibility Monitor, Strategist, Copywriter, Critic. Chacun a reçu son rôle par message en DM (rôles dans OASIS-TEAMMATES.md).
- Audit de départ du Visibility Monitor : M&T cité dans 0 réponse sur 5 (concurrents cités : P&R Plumbing, Bluewater, Village Plumbing, Petri Plumbing…).
- Un salon multi-agents se crée seulement par le MCP Oasis (create_room, add_room_participant), et update_agent.system_prompt fixe les instructions. Il faut que Marceau authentifie le MCP oasis (/mcp).
- 12 h 55 : dépôt GitHub de l'équipe = squidgyseth/my-guy (invitation acceptée, clone dans /Volumes/MarceauCode/Travail-Mac/my-guy). PR #1 « marketing-brain » : src/lib/marketing-brain.server.js (buildStrategy, writeWithCritic, copyRules) + critic_score/critic_report sur ContentPiece. À fusionner par Seth à l'étape 5. Non testé de bout en bout (il faut la passerelle IA de Base44).
- MCP base44 et oasis authentifiés (cette session-ci ne les voit pas : passer par `claude -p --allowedTools "mcp__oasis__*"` ou une nouvelle session). Salon Oasis « mt-plumbing » : https://joinoasis.com/rooms/69c06694-b370-496e-828e-2a34f7657060 , avec les 4 agents (system_prompt enregistré). Coup d'envoi posté, la chaîne tourne sur M&T.
- 12 h 50 : PR #1 complétée par src/lib/oasis.server.js (passerelle REST Oasis : postToOasis, readOasisRoom, oasisBrief). Il manque la clé OASIS_API_KEY (Oasis Settings > API), à donner en privé à Seth.
- 12 h 46 : clé API Oasis créée (accord de Marceau « oui fiat »), libellé « My Guy Base44 app (hackathon) », rangée dans ~/.config/my-guy/oasis_api_key (droits 600, jamais affichée). Testée : GET /me/organization 200, POST message 201, GET messages OK. Le Copywriter a posté 3 brouillons dans mt-plumbing. Reste : Marceau donne la clé en privé à Seth (secret Base44 OASIS_API_KEY) ; Seth fusionne la PR #1 à l'étape 5.
- 13 h 05 : Critic a rejeté les 3 pages M&T (tour 1 : 55,6/48,6/61,1 ; tour 2 : 63,9/56,9/63,9), faute de citation du patron et de chantier documenté = argument pour l'appel. Textes de rendu, post LinkedIn et pitch Oasis 30 s : SUBMISSION-EN.md + Google Doc 1B9gnRbCskrBXxn2wS2KXGitEawUW01sf6tdI8yX3CXM dans le Drive d'équipe.
- 13 h 10 : Marceau : « Il faut montrer le truc de façon visuelle. Regarde les critères pour la démonstration. » → je construis l'écran /room (salle des agents visuelle, vraies données Oasis, repli sur un instantané enregistré) dans src/lib/agent-room.js + agent-room-snapshot.json + route, sur la branche marketing-brain (rebasée sur main). Fils Oasis lisibles par GET /rooms/{id}/threads/{root_id}.
- 13 h 15 : écran /room écrit (src/routes/room.jsx, src/lib/agent-room.js, agent-room-fns.js, readAgentRoom dans oasis.server.js, instantané réel agent-room-snapshot.json). Reste : compiler, tester visuellement, pousser sur marketing-brain, prévenir Seth.
- 13 h 25 : /room poussé (b9e0b6b), PR #1 rebasée sur main, build OK, commentaire à Seth. Écran testé en local en 1440x900 (instantané).
- 13 h 40 : Marceau : « Il faut que tu fasses une démonstration des agents qui travaillent entre eux […] qu'ils discutent entre eux, qu'ils ont tous leur expertise » → écran /team (conversation rejouée, carte des relais, badges d'expertise), poussé bde9673, commentaire PR.
