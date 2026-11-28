"""Language support for the local (rules-written, no AI) Eden Mentor.

Answers are composed from fixed sentences in English, Brazilian Portuguese and European Portuguese. Language only changes
the words: the facts used and the advice given come from the stored answers, never from the language.
The client sends `lang` (en | pt-BR | pt-PT) and, for starter buttons, an `intent`; free text is matched against
English and Portuguese keywords (accents ignored).
"""
from __future__ import annotations

import unicodedata
from typing import Dict, List, Optional

SUPPORTED = ("en", "pt-BR", "pt-PT")


def norm_lang(value: Optional[str]) -> str:
    s = (value or "").strip().lower()
    if s in ("pt-br", "pt_br"):
        return "pt-BR"
    if s.startswith("pt"):
        return "pt-PT"
    return "en"


def fold(text: str) -> str:
    """Lower-case and strip accents so 'irrigação' matches 'irrigacao'."""
    return "".join(c for c in unicodedata.normalize("NFD", (text or "").lower()) if unicodedata.category(c) != "Mn")


# ---- sentences -------------------------------------------------------------------------------------------------
EN: Dict[str, str] = {
    "mode.local-rules": "Local guidance (rules written by Awakening Eden, no AI)",
    "mode.local-rules-fallback": "Local guidance (AI was unavailable, so no AI answered)",
    "mode.hosted-ai": "AI-assisted answer",
    "truth": "Eden Mentor separates project facts from suggestions. It cannot see your photos or interpret map geometry, and it never treats a sketch or aerial image as a survey.",
    "rate": "Eden Mentor needs a short pause for this project. Try again in a few minutes.",

    "missing.where_land": "where the land is (region, and hemisphere if outside Portugal)",
    "missing.goal": "what you most want from this land",
    "missing.summer_water": "how much water is available for young plants in summer",
    "missing.area_size": "the size of the area, and whether it was measured or estimated",
    "missing.line_length": "the planting-line length",
    "missing.contour_checked": "whether the contour was checked on the ground",
    "missing.country": "which country the row is in (legal checks need it)",
    "missing.arrangement": "what kind of row you intend (quantities depend on it)",

    "unk.length_m": "the line length", "unk.contour_checked": "whether the contour was checked on the ground",
    "unk.establishment_water": "summer water for young plants", "unk.frost": "winter frost", "unk.soil_depth": "soil depth", "unk.drainage": "drainage",
    "unk.arrangement": "what kind of row you intend",
    "layer.anchor": "anchors", "layer.support": "support", "layer.shrub": "shrubs", "layer.herb": "herbs", "layer.ground": "ground cover", "layer.climber": "climbers", "layer.other": "other",
    "need.support": "support/biomass plants", "need.ground": "living ground cover", "need.herb": "flowering herbs", "need.shrub": "shrubs",
    "sample": " (These are sample answers, not your land: replace them before relying on this.)",
    "still_unknown": " Still unknown: {list}.",

    "obs.intro": "Before planting, I would observe: ",
    "obs.water": "walk the line after heavy rain and note where water runs, pools or soaks in",
    "obs.contour": "check the contour with an A-frame or water level",
    "obs.contour_re": "re-check the staked contour where it bends",
    "obs.soil": "dig a small test hole to see soil depth and how fast water drains",
    "obs.green": "note which plants stay green in late summer",
    "div.chosen": "Chosen so far: {have}. ", "div.nothing": "nothing yet",
    "div.missing": "Missing layers: {list}. ", "div.all": "All main layers have something. ",
    "div.body": "Biomass comes mainly from support plants you cut back and lay on the bed (chop and drop); diversity comes from mixing heights, flowering times and lifespans. These are design suggestions for you to choose; the row's suggestion panel can add one with an undo.",
    "water.none": "With no summer water, choose drought-adapted plants, plant at the start of the rains, mulch thickly and expect to replant some gaps.",
    "water.little": "With a little hand-watering, water deeply and rarely, prioritise the long-lived anchors, and keep mulch thick.",
    "water.other": "Water for the first two summers decides which plants survive; record what you will have before buying plants.",
    "water.tail": " Less water usually means fewer, tougher plants and more ground cover, rather than a denser row.",
    "winter.med": "In a northern Mediterranean climate, late autumn to winter is the usual time for bare-root trees, shrubs and cover crops, but only when the soil is moist and no hard frost is forecast. Frost-tender plants wait until spring.",
    "winter.ask": "Tell me your climate pattern and hemisphere first; I won't apply a Mediterranean calendar without them.",
    "asm.intro": "Assumptions that could change this design: ",
    "asm.length": "the line length is {source}, so quantities may change",
    "asm.contour": "the contour has not been checked on the ground",
    "asm.unknown": "{what} is unknown",
    "asm.spacing": "plant spacing uses planning ranges, not your chosen cultivars",
    "asm.arrangement": "no arrangement is chosen yet, so no quantities are calculated",
    "asm.legal": "legal restrictions were not checked because the country is not Portugal or not chosen",
    "next.find": "Smallest useful next step: find out {first}. ",
    "next.stake": "Smallest useful next step: stake the checked line and mulch the first few metres. ",
    "next.tail": "One clear observation now is worth more than a bigger plan.",

    "gen.prefix": "For {loc}, I would keep the next move small, observable and reversible. Your current goals are {goals}.",
    "gen.yoursite": "your site", "gen.yourgoals": "your stated goals",
    "gen.photo": " Use the image as a visual underlay, then sketch what you actually know: existing trees, access, slope clues, water observations and proposed zones. I cannot infer surveyed slope, boundaries or hydrology from an image alone. Calibrate measurements in the field before quantities or earthworks decisions.",
    "gen.water": " Keep water and earth-shaping ideas at concept level first. Mark observed runoff and wet/dry patterns, then field-check contour and safe overflow. A contour row does not need to be rotated to north-south merely for sunlight; manage light with strata, spacing, species choice and pruning where hydrology or access sets the geometry.",
    "gen.poultry": " Mobile poultry can be a fertility and disturbance layer rather than a permanent fixture. Design shade, water, predator safety, plant protection, resting periods and easy movement first. In syntropic alleys, keep the tractor width and turning path compatible with the rows before adding density.",
    "gen.rows": " Start with the measured planting line, then compose strata, succession and functions through time. Protect soil first, add support/biomass capacity, place long-lived productive anchors, then lower and temporary layers. Establish densely only when pruning, thinning and biomass cycling are realistic.",
    "gen.plants": " Treat spacing as a planning range, not a universal number. Mature canopy, rootstock/cultivar, pruning intensity, irrigation, access and succession all change the answer. Use the Plant Palette for site-fit candidates, then verify final nursery quantities against measured geometry.",
    "gen.garden": " Put high-care beds where daily access, water, compost and harvest are easy. Start with a compact bed block and good paths, then expand only after one season shows the labour and water rhythm.",
    "gen.default": " Tell me what you are deciding right now, and I will separate what is known, what is a design hypothesis, what should be observed in the field, and the smallest regenerative next action.",
}

PT: Dict[str, str] = {
    "mode.local-rules": "Orientação local (regras escritas pela Awakening Eden, sem IA)",
    "mode.local-rules-fallback": "Orientação local (a IA não estava disponível, por isso nenhuma IA respondeu)",
    "mode.hosted-ai": "Resposta com apoio de IA",
    "truth": "O Eden Mentor separa os factos do projeto das sugestões. Não consegue ver as suas fotografias nem interpretar a geometria do mapa, e nunca trata um esboço ou uma imagem aérea como um levantamento.",
    "rate": "O Eden Mentor precisa de uma pequena pausa para este projeto. Tente de novo dentro de alguns minutos.",

    "missing.where_land": "onde fica o terreno (região, e hemisfério se for fora de Portugal)",
    "missing.goal": "o que mais quer deste terreno",
    "missing.summer_water": "quanta água há para as plantas jovens no verão",
    "missing.area_size": "o tamanho da área e se foi medida ou estimada",
    "missing.line_length": "o comprimento da linha de plantação",
    "missing.contour_checked": "se a curva de nível foi verificada no terreno",
    "missing.country": "em que país fica a linha (as verificações legais precisam disso)",
    "missing.arrangement": "que tipo de linha pretende (as quantidades dependem disso)",

    "unk.length_m": "o comprimento da linha", "unk.contour_checked": "se a curva de nível foi verificada no terreno",
    "unk.establishment_water": "a água de verão para as plantas jovens", "unk.frost": "a geada de inverno", "unk.soil_depth": "a profundidade do solo", "unk.drainage": "a drenagem",
    "unk.arrangement": "que tipo de linha pretende",
    "layer.anchor": "âncoras", "layer.support": "apoio", "layer.shrub": "arbustos", "layer.herb": "ervas", "layer.ground": "cobertura do solo", "layer.climber": "trepadeiras", "layer.other": "outras",
    "need.support": "plantas de apoio/biomassa", "need.ground": "cobertura do solo viva", "need.herb": "ervas floridas", "need.shrub": "arbustos",
    "sample": " (São respostas de exemplo, não o seu terreno: substitua-as antes de confiar nisto.)",
    "still_unknown": " Ainda por saber: {list}.",

    "obs.intro": "Antes de plantar, eu observaria: ",
    "obs.water": "percorrer a linha depois de chuva forte e anotar onde a água corre, empoça ou se infiltra",
    "obs.contour": "verificar a curva de nível com um nível em A ou nível de água",
    "obs.contour_re": "voltar a verificar a curva de nível marcada com estacas nos pontos em que se dobra",
    "obs.soil": "abrir um pequeno buraco de ensaio para ver a profundidade do solo e a rapidez com que a água escoa",
    "obs.green": "reparar que plantas se mantêm verdes no fim do verão",
    "div.chosen": "Escolhidas até agora: {have}. ", "div.nothing": "ainda nada",
    "div.missing": "Camadas em falta: {list}. ", "div.all": "Todas as camadas principais têm alguma coisa. ",
    "div.body": "A biomassa vem sobretudo das plantas de apoio que corta e deixa sobre o canteiro (cortar e deixar no solo); a diversidade vem de misturar alturas, épocas de floração e durações de vida. São sugestões de desenho para escolher; o painel de sugestões da linha pode acrescentar uma, com opção de desfazer.",
    "water.none": "Sem água no verão, escolha plantas adaptadas à seca, plante no início das chuvas, faça uma cobertura espessa e conte com replantar algumas falhas.",
    "water.little": "Com pouca rega à mão, regue em profundidade e poucas vezes, dê prioridade às âncoras de vida longa e mantenha a cobertura espessa.",
    "water.other": "A água dos dois primeiros verões decide que plantas sobrevivem; registe o que vai ter antes de comprar plantas.",
    "water.tail": " Menos água quer dizer, normalmente, menos plantas, mais resistentes, e mais cobertura do solo, e não uma linha mais densa.",
    "winter.med": "Num clima mediterrânico do hemisfério norte, do fim do outono ao inverno é a época habitual para árvores e arbustos de raiz nua e para culturas de cobertura, mas só com o solo húmido e sem previsão de geada forte. As plantas sensíveis à geada esperam pela primavera.",
    "winter.ask": "Diga-me primeiro o seu padrão de clima e o hemisfério; não aplico um calendário mediterrânico sem eles.",
    "asm.intro": "Pressupostos que podem mudar este desenho: ",
    "asm.length": "o comprimento da linha é {source}, por isso as quantidades podem mudar",
    "asm.contour": "a curva de nível não foi verificada no terreno",
    "asm.unknown": "{what} é desconhecido",
    "asm.spacing": "o espaçamento das plantas usa intervalos de planeamento, não as cultivares que escolher",
    "asm.arrangement": "ainda não há arranjo escolhido, por isso não se calculam quantidades",
    "asm.legal": "as restrições legais não foram verificadas porque o país não é Portugal ou não foi escolhido",
    "next.find": "Passo útil mais pequeno: descubra {first}. ",
    "next.stake": "Passo útil mais pequeno: marque com estacas a linha verificada e cubra os primeiros metros. ",
    "next.tail": "Uma observação clara agora vale mais do que um plano maior.",

    "gen.prefix": "Para {loc}, eu manteria o passo seguinte pequeno, observável e reversível. Os seus objetivos atuais são {goals}.",
    "gen.yoursite": "o seu local", "gen.yourgoals": "os objetivos que indicou",
    "gen.photo": " Use a imagem como fundo visual e depois esboce o que realmente sabe: árvores existentes, acessos, indícios de declive, observações de água e zonas propostas. Não consigo deduzir declive, limites ou hidrologia medidos só a partir de uma imagem. Calibre as medidas no terreno antes de decidir quantidades ou obras de terra.",
    "gen.water": " Mantenha as ideias de água e de modelação do terreno ao nível do conceito. Marque o escoamento observado e os padrões húmido/seco, depois verifique no terreno a curva de nível e o descarregador seguro. Uma linha em curva de nível não tem de ser rodada para norte-sul só por causa do sol; gira-se a luz com estratos, espaçamento, escolha de espécies e poda quando a hidrologia ou o acesso definem a geometria.",
    "gen.poultry": " As aves móveis podem ser uma camada de fertilidade e de perturbação, e não uma instalação fixa. Desenhe primeiro sombra, água, segurança contra predadores, proteção das plantas, períodos de descanso e facilidade de movimento. Em ruas sintrópicas, mantenha a largura do trator e o raio de viragem compatíveis com as linhas antes de aumentar a densidade.",
    "gen.rows": " Comece pela linha de plantação medida e depois componha estratos, sucessão e funções ao longo do tempo. Proteja primeiro o solo, acrescente capacidade de apoio/biomassa, coloque âncoras produtivas de vida longa e só depois as camadas mais baixas e temporárias. Só instale em alta densidade quando a poda, o desbaste e a reciclagem de biomassa forem realistas.",
    "gen.plants": " Trate o espaçamento como um intervalo de planeamento, não como um número universal. A copa adulta, o porta-enxerto e a cultivar, a intensidade de poda, a rega, o acesso e a sucessão mudam a resposta. Use a Paleta de plantas para candidatas adequadas ao local e confirme as quantidades finais no viveiro com a geometria medida.",
    "gen.garden": " Ponha os canteiros que exigem mais cuidados onde o acesso diário, a água, o composto e a colheita sejam fáceis. Comece com um bloco compacto de canteiros e bons caminhos e só alargue depois de uma estação mostrar o ritmo de trabalho e de água.",
    "gen.default": " Diga-me o que está a decidir neste momento e eu separo o que é conhecido, o que é hipótese de desenho, o que deve ser observado no terreno e o passo regenerativo mais pequeno a seguir.",
}

# Brazilian Portuguese: only the differences from the shared text above.
PT_BR: Dict[str, str] = {
    "truth": "O Eden Mentor separa os fatos do projeto das sugestões. Ele não consegue ver suas fotos nem interpretar a geometria do mapa, e nunca trata um esboço ou uma imagem aérea como um levantamento.",
    "rate": "O Eden Mentor precisa de uma pausa curta para este projeto. Tente de novo em alguns minutos.",
    "missing.where_land": "onde fica o terreno (região, e hemisfério se for fora de Portugal)",
    "missing.goal": "o que você mais quer deste terreno",
    "missing.line_length": "o comprimento da linha de plantio",
    "missing.arrangement": "que tipo de linha você pretende (as quantidades dependem disso)",
    "sample": " (São respostas de exemplo, não o seu terreno: troque-as antes de confiar nisto.)",
    "obs.intro": "Antes de plantar, eu observaria: ",
    "obs.soil": "cavar um buraco de teste pequeno para ver a profundidade do solo e a rapidez com que a água é absorvida",
    "water.little": "Com pouca irrigação manual, regue fundo e raramente, priorize as âncoras de vida longa e mantenha a cobertura espessa.",
    "water.other": "A água dos dois primeiros verões decide quais plantas sobrevivem; anote o que você vai ter antes de comprar plantas.",
    "winter.med": "Em um clima mediterrâneo do hemisfério norte, do fim do outono ao inverno é a época habitual para árvores e arbustos de raiz nua e para plantas de cobertura, mas só com o solo úmido e sem previsão de geada forte. As plantas sensíveis à geada esperam a primavera.",
    "winter.ask": "Diga primeiro o seu padrão de clima e o hemisfério; não aplico um calendário mediterrâneo sem eles.",
    "next.find": "Menor próximo passo útil: descubra {first}. ",
    "next.stake": "Menor próximo passo útil: marque com estacas a linha verificada e cubra os primeiros metros com cobertura. ",
    "next.tail": "Uma observação clara agora vale mais do que um plano maior.",
    "gen.prefix": "Para {loc}, eu manteria o próximo passo pequeno, observável e reversível. Seus objetivos atuais são {goals}.",
    "gen.yoursite": "o seu local", "gen.yourgoals": "os objetivos que você indicou",
    "gen.default": " Diga o que você está decidindo agora, e eu separo o que é conhecido, o que é hipótese de projeto, o que deve ser observado no campo e o menor próximo passo regenerativo.",
    "gen.garden": " Coloque os canteiros que exigem mais cuidado onde o acesso diário, a água, o composto e a colheita sejam fáceis. Comece com um bloco compacto de canteiros e bons caminhos, e só amplie depois que uma estação mostrar o ritmo de trabalho e de água.",
    "gen.rows": " Comece pela linha de plantio medida e depois componha estratos, sucessão e funções ao longo do tempo. Proteja o solo primeiro, acrescente capacidade de apoio/biomassa, coloque âncoras produtivas de vida longa e só depois as camadas mais baixas e temporárias. Só plante adensado quando poda, desbaste e ciclagem de biomassa forem realistas.",
}

_TABLES = {"en": EN, "pt-PT": PT, "pt-BR": {**PT, **PT_BR}}


def tr(lang: str, key: str, **params) -> str:
    table = _TABLES.get(norm_lang(lang), EN)
    text = table.get(key) or EN.get(key) or key
    return text.format(**params) if params else text


# ---- intents ---------------------------------------------------------------------------------------------------
INTENT_KEYWORDS: Dict[str, List[str]] = {
    "observe": ["observe", "look at", "before planting", "observar", "antes de plantar"],
    "diversity": ["diversity", "biomass", "diversidade", "biomassa"],
    "water": ["irrigation", "summer water", "little water", "no water", "dry", "irrigacao", "rega", "agua de verao", "pouca agua", "sem agua", "seca"],
    "winter": ["winter", "establish", "plant now", "this season", "inverno", "instalar", "implantar", "plantar agora", "esta epoca"],
    "assumptions": ["assumption", "pressuposto", "suposic", "premissa"],
    "next": ["smallest", "next step", "start", "proximo passo", "menor passo", "passo mais pequeno", "comecar", "iniciar"],
}
INTENT_ORDER = ["observe", "diversity", "water", "winter", "assumptions", "next"]
INTENTS = set(INTENT_ORDER)


def detect_intent(message: str, intent: Optional[str] = None) -> Optional[str]:
    """A starter button sends its intent; free text is matched against English and Portuguese keywords."""
    if intent in INTENTS:
        return intent
    text = fold(message)
    for name in INTENT_ORDER:
        if any(fold(k) in text for k in INTENT_KEYWORDS[name]):
            return name
    return None


GENERIC_KEYWORDS: List[tuple] = [
    ("photo", ["photo", "map", "aerial", "drone", "google earth", "google maps", "foto", "mapa", "aerea", "imagem"]),
    ("water", ["contour", "swale", "water", "pond", "half moon", "earthwork", "curva de nivel", "rego", "agua", "lago", "charca", "terraplanagem", "valeta"]),
    ("poultry", ["chicken", "duck", "tractor", "poultry", "galinha", "pato", "trator", "aves"]),
    ("rows", ["food forest", "syntropic", "row", "strata", "succession", "floresta comestivel", "sintropic", "linha", "estrato", "sucessao"]),
    ("plants", ["plant", "spacing", "species", "guild", "planta", "espacamento", "especie"]),
    ("garden", ["raised bed", "garden", "vegetable", "kitchen", "canteiro", "horta", "jardim", "legume"]),
]


def generic_topic(message: str) -> Optional[str]:
    text = fold(message)
    for name, words in GENERIC_KEYWORDS:
        if any(fold(w) in text for w in words):
            return name
    return None
