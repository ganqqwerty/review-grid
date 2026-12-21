const deck = [
  ['der See', 'deːɐ̯ zeː', 'lake', 'A large body of water surrounded by land.',
    'Wir schwimmen heute im <b>See</b>.', 'We’re swimming in the lake today.'],
  ['einsteigen', 'ˈaɪ̯nʃtaɪ̯ɡn̩', 'to get on', 'To board a train, bus or other vehicle.',
    'Bitte <b>steigen</b> Sie jetzt <b>ein</b>.', 'Please get on now.'],
  ['das Fahrrad', 'das ˈfaːɐ̯ˌʁaːt', 'bicycle', 'A two-wheeled vehicle you pedal.',
    'Ich nehme <b>das Fahrrad</b>.', 'I’ll take the bike.'],
  ['wandern', 'ˈvandɐn', 'to hike', 'To take a long walk in the countryside.',
    'Wir <b>wandern</b> in den Bergen.', 'We’re hiking in the mountains.'],
  ['die Bäckerei', 'diː bɛkəˈʁaɪ̯', 'bakery', 'A shop that makes and sells bread and pastries.',
    '<b>Die Bäckerei</b> öffnet um sieben.', 'The bakery opens at seven.'],
  ['über die Brücke', 'ˈyːbɐ diː ˈbʁʏkə', 'across the bridge', 'From one side to the other using a bridge.',
    'Wir gehen <b>über die Brücke</b>.', 'We’re walking across the bridge.'],
  ['der Regenschirm', 'deːɐ̯ ˈʁeːɡn̩ˌʃɪʁm', 'umbrella', 'A cover you hold over your head to stay dry.',
    'Wo ist mein <b>Regenschirm</b>?', 'Where’s my umbrella?'],
  ['Einen Kaffee, bitte.', 'ˈaɪ̯nən ˈkafeː ˈbɪtə', 'A coffee, please.', 'A polite way to order a cup of coffee.',
    'Ich hätte gern <b>einen Kaffee, bitte.</b>', 'I’d like a coffee, please.'],
  ['das Schloss', 'das ʃlɔs', 'castle', 'A large, grand home for a ruler or noble family.',
    '<b>Das Schloss</b> liegt auf einem Hügel.', 'The castle stands on a hill.']
].map(([word, ipa, meaning, definition, example, translation], id) =>
  ({id, picture:[1,3,5,7].includes(id) ? null : id, word, ipa, meaning, definition, example, translation}))

