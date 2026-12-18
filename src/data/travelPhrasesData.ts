export type TravelCategory = 'food' | 'transit' | 'shopping' | 'hotel' | 'sos';

export interface TravelPhrase {
  id: string;
  category: TravelCategory;
  japanese: string;
  furigana: string;
  romaji: string;
  spanish: string;
  tip?: string;
}

export const TRAVEL_CATEGORIES: { id: TravelCategory; label: string; emoji: string }[] = [
  { id: 'food', label: 'Comida', emoji: '🍜' },
  { id: 'transit', label: 'Trenes', emoji: '🚃' },
  { id: 'shopping', label: 'Compras', emoji: '🛍️' },
  { id: 'hotel', label: 'Hotel', emoji: '🏨' },
  { id: 'sos', label: 'Auxilio', emoji: '🆘' }
];

export const TRAVEL_PHRASES: TravelPhrase[] = [
  // 🍜 Comida y Konbini
  {
    id: 'tr-food-1',
    category: 'food',
    japanese: 'お水を ください。',
    furigana: 'おみずを ください。',
    romaji: 'Omizu o kudasai.',
    spanish: 'Un vaso de agua, por favor.',
    tip: 'En casi todos los restaurantes en Japón el agua o té frío es gratis.'
  },
  {
    id: 'tr-food-2',
    category: 'food',
    japanese: 'ここで 食べます。',
    furigana: 'ここで たべます。',
    romaji: 'Koko de tabemasu.',
    spanish: 'Para comer aquí (en el local).',
    tip: 'Muy común que te lo pregunten en cafeterías y konbini (イートイン).'
  },
  {
    id: 'tr-food-3',
    category: 'food',
    japanese: '持ち帰りで お願いします。',
    furigana: 'もちかえりで おねがいします。',
    romaji: 'Mochikaeri de onegaishimasu.',
    spanish: 'Para llevar, por favor.',
    tip: 'También puedes decir テイクアウト (teikuauto).'
  },
  {
    id: 'tr-food-4',
    category: 'food',
    japanese: 'お会計を お願いします。',
    furigana: 'おかいけいを おねがいします。',
    romaji: 'Okaikei o onegaishimasu.',
    spanish: 'La cuenta, por favor.',
    tip: 'En muchos lugares pagas directo en la caja al salir, llevando la hojita de la mesa.'
  },
  {
    id: 'tr-food-5',
    category: 'food',
    japanese: 'カード / Suica で 払えますか？',
    furigana: 'カード / スイカ で はらえますか？',
    romaji: 'Kaado / Suika de haraemasu ka?',
    spanish: '¿Puedo pagar con tarjeta / Suica?',
    tip: 'Suica/Pasmo funcionan en casi todos los konbini, máquinas y muchos restaurantes.'
  },
  {
    id: 'tr-food-6',
    category: 'food',
    japanese: '英語の メニューは ありますか？',
    furigana: 'えいごの メニューは ありますか？',
    romaji: 'Eigo no menyuu wa arimasu ka?',
    spanish: '¿Tienen menú en inglés?',
    tip: 'Si no tienen, apunta con el dedo o usa el modo pantalla grande.'
  },
  {
    id: 'tr-food-7',
    category: 'food',
    japanese: 'おすすめは 何ですか？',
    furigana: 'おすすめは なんですか？',
    romaji: 'Osusume wa nan desu ka?',
    spanish: '¿Qué me recomienda?',
    tip: 'Ideal en izakayas o tiendas de ramen.'
  },
  {
    id: 'tr-food-8',
    category: 'food',
    japanese: 'ごちそうさまでした！',
    furigana: 'ごちそうさまでした！',
    romaji: 'Gochisousama deshita!',
    spanish: '¡Estuvo delicioso, muchas gracias!',
    tip: 'Se dice al salir del restaurante; siempre saca una sonrisa.'
  },

  // 🚃 Trenes y Direcciones
  {
    id: 'tr-tran-1',
    category: 'transit',
    japanese: 'すみません、トイレは どこですか？',
    furigana: 'すみません、トイレは どこですか？',
    romaji: 'Sumimasen, toire wa doko desu ka?',
    spanish: 'Disculpe, ¿dónde está el baño?',
    tip: 'Todas las estaciones de tren y konbini grandes tienen baños limpios y gratuitos.'
  },
  {
    id: 'tr-tran-2',
    category: 'transit',
    japanese: 'この 電車は 渋谷へ 行きますか？',
    furigana: 'この でんしゃは しぶやへ いきますか？',
    romaji: 'Kono densha wa Shibuya e ikimasu ka?',
    spanish: '¿Este tren va a Shibuya?',
    tip: 'Cambia «Shibuya» por tu destino: Shinjuku (新宿), Tokio (東京), Kioto (京都).'
  },
  {
    id: 'tr-tran-3',
    category: 'transit',
    japanese: '駅は どこですか？',
    furigana: 'えきは どこですか？',
    romaji: 'Eki wa doko desu ka?',
    spanish: '¿Dónde está la estación?',
    tip: 'Sigue los letreros con el ícono de tren o pregunta al personal.'
  },
  {
    id: 'tr-tran-4',
    category: 'transit',
    japanese: 'コインロッカーは ありますか？',
    furigana: 'コインロッカーは ありますか？',
    romaji: 'Koin rokkaa wa arimasu ka?',
    spanish: '¿Hay casilleros (lockers) para maletas?',
    tip: 'En casi todas las estaciones hay lockers pagables con Suica o monedas de 100¥.'
  },
  {
    id: 'tr-tran-5',
    category: 'transit',
    japanese: 'ここへ 行きたいです。',
    furigana: 'ここへ いきたいです。',
    romaji: 'Koko e ikitai desu.',
    spanish: 'Quiero ir aquí (señalando el mapa).',
    tip: 'Muéstrales Google Maps en tu celular mientras dices esta frase.'
  },

  // 🛍️ Compras y Tax-Free
  {
    id: 'tr-shop-1',
    category: 'shopping',
    japanese: 'これは いくらですか？',
    furigana: 'これは いくらですか？',
    romaji: 'Kore wa ikura desu ka?',
    spanish: '¿Cuánto cuesta esto?',
    tip: 'Útil en mercados callejeros y tienditas tradicionales.'
  },
  {
    id: 'tr-shop-2',
    category: 'shopping',
    japanese: '免税（Tax-Free）に なりますか？',
    furigana: 'めんぜい に なりますか？',
    romaji: 'Menzei ni narimasu ka?',
    spanish: '¿Aplica libre de impuestos (Tax-Free)?',
    tip: 'Necesitas llevar tu pasaporte físico original y gastar mínimo 5,000¥.'
  },
  {
    id: 'tr-shop-3',
    category: 'shopping',
    japanese: '袋を ください。',
    furigana: 'ふくろを ください。',
    romaji: 'Fukuro o kudasai.',
    spanish: 'Una bolsa, por favor.',
    tip: 'Las bolsas plásticas cuestan ~3–5¥; en el konbini te preguntarán «Fukuro irimasu ka?».'
  },
  {
    id: 'tr-shop-4',
    category: 'shopping',
    japanese: '見ている だけです。',
    furigana: 'みている だけです。',
    romaji: 'Mite iru dake desu.',
    spanish: 'Solo estoy mirando, gracias.',
    tip: 'Perfecta cuando un vendedor se acerca a ofrecerte ayuda.'
  },
  {
    id: 'tr-shop-5',
    category: 'shopping',
    japanese: 'もっと 大きい サイズは ありますか？',
    furigana: 'もっと おおきい サイズは ありますか？',
    romaji: 'Motto ookii saizu wa arimasu ka?',
    spanish: '¿Tiene una talla más grande?',
    tip: 'Para más pequeña cambia おおきい por ちいさい (chiisai).'
  },

  // 🏨 Hotel y Aeropuerto
  {
    id: 'tr-hot-1',
    category: 'hotel',
    japanese: '予約を して います。',
    furigana: 'よやくを して います。',
    romaji: 'Yoyaku o shite imasu.',
    spanish: 'Tengo una reservación.',
    tip: 'Ten a la mano tu pasaporte; siempre lo escanean al hacer check-in.'
  },
  {
    id: 'tr-hot-2',
    category: 'hotel',
    japanese: '荷物を あずけられますか？',
    furigana: 'にもつを あずけられますか？',
    romaji: 'Nimotsu o azukeraremasu ka?',
    spanish: '¿Puedo dejar mi equipaje guardado?',
    tip: 'Casi todos los hoteles guardan maletas gratis antes del check-in o tras el check-out.'
  },
  {
    id: 'tr-hot-3',
    category: 'hotel',
    japanese: 'Wi-Fi の パスワードは 何ですか？',
    furigana: 'ワイファイ の パスワードは なんですか？',
    romaji: 'Waifai no pasuwaado wa nan desu ka?',
    spanish: '¿Cuál es la contraseña del Wi-Fi?',
    tip: 'Normalmente viene escrita en la funda de la llave de la habitación.'
  },

  // 🆘 Comunicación Rápida / Auxilio
  {
    id: 'tr-sos-1',
    category: 'sos',
    japanese: 'すみません、日本語が わかりません。',
    furigana: 'すみません、にほんごが わかりません。',
    romaji: 'Sumimasen, nihongo ga wakarimasen.',
    spanish: 'Disculpe, no entiendo japonés.',
    tip: 'Decirlo con calma y una inclinación ligera hace que todos intenten ayudarte.'
  },
  {
    id: 'tr-sos-2',
    category: 'sos',
    japanese: 'もっと ゆっくり お願いします。',
    furigana: 'もっと ゆっくり おねがいします。',
    romaji: 'Motto yukkuri onegaishimasu.',
    spanish: 'Más despacio, por favor.',
    tip: 'Útil cuando sí entiendes las palabras pero hablan muy rápido.'
  },
  {
    id: 'tr-sos-3',
    category: 'sos',
    japanese: '書いて いただけますか？',
    furigana: 'かいて いただけますか？',
    romaji: 'Kaite itadakemasu ka?',
    spanish: '¿Me lo podría escribir, por favor?',
    tip: 'Perfecto para números de andén, precios u horarios.'
  },
  {
    id: 'tr-sos-4',
    category: 'sos',
    japanese: '助けて ください！',
    furigana: 'たすけて ください！',
    romaji: 'Tasukete kudasai!',
    spanish: '¡Ayuda, por favor!',
    tip: 'Emergencias en Japón: Policía 110 · Ambulancia/Bomberos 119.'
  }
];
