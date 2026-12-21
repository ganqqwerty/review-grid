// The picture number selects a piece of the travel or landscape sheet.
const moreWords = [
  [1,'der Bahnhof','deːɐ̯ ˈbaːnˌhoːf','train station','A place where trains stop for passengers.','Wo ist <b>der Bahnhof</b>?','Where is the train station?'],
  [3,'der Rucksack','deːɐ̯ ˈʁʊkˌzak','backpack','A bag you carry on your back.','Mein <b>Rucksack</b> ist schwer.','My backpack is heavy.'],
  [9,'das Tal','das taːl','valley','Low land between hills or mountains.','Wir fahren durch <b>das Tal</b>.','We’re driving through the valley.'],
  [null,'frisch','fʁɪʃ','fresh','Recently made or picked.','Das Brot ist noch <b>frisch</b>.','The bread is still fresh.'],
  [null,'ausleihen','ˈaʊ̯sˌlaɪ̯ən','to borrow','To take something for a while and return it.','Kann ich dein Rad <b>ausleihen</b>?','Can I borrow your bike?'],
  [null,'am Ufer','am ˈuːfɐ','by the water','At the edge of a lake or river.','Wir sitzen <b>am Ufer</b>.','We’re sitting by the water.'],
  [6,'der Regen','deːɐ̯ ˈʁeːɡn̩','rain','Water that falls from clouds in drops.','<b>Der Regen</b> hört auf.','The rain is stopping.'],
  [null,'bestellen','bəˈʃtɛlən','to order','To ask for food or a drink.','Ich möchte etwas <b>bestellen</b>.','I’d like to order something.'],
  [5,'die Altstadt','diː ˈaltˌʃtat','old town','The historic part of a town or city.','Wir erkunden <b>die Altstadt</b>.','We’re exploring the old town.'],

  [10,'der Hafen','deːɐ̯ ˈhaːfn̩','harbor','A sheltered place for boats.','<b>Der Hafen</b> ist ganz nah.','The harbor is very close.'],
  [null,'umsteigen','ˈʊmˌʃtaɪ̯ɡn̩','to change trains','To leave one train and board another.','Wir müssen in Ulm <b>umsteigen</b>.','We have to change trains in Ulm.'],
  [4,'das Brötchen','das ˈbʁøːtçən','bread roll','A small loaf for one person.','Ich esse ein <b>Brötchen</b>.','I’m eating a bread roll.'],
  [null,'segeln','ˈzeːɡl̩n','to sail','To travel in a boat that uses wind.','Wir <b>segeln</b> über den See.','We sail across the lake.'],
  [7,'die Tasse','diː ˈtasə','cup','A small vessel for a hot drink.','<b>Die Tasse</b> ist leer.','The cup is empty.'],
  [10,'der Leuchtturm','deːɐ̯ ˈlɔʏ̯çtˌtʊʁm','lighthouse','A tower with a light that guides ships.','<b>Der Leuchtturm</b> ist rot und weiß.','The lighthouse is red and white.'],
  [null,'unterwegs','ʊntɐˈveːks','on the way','While traveling to a place.','Ich bin schon <b>unterwegs</b>.','I’m already on my way.'],
  [null,'nass','nas','wet','Covered with water.','Meine Schuhe sind <b>nass</b>.','My shoes are wet.'],
  [5,'der Fluss','deːɐ̯ flʊs','river','A large natural stream of water.','<b>Der Fluss</b> fließt durch die Stadt.','The river flows through town.'],

  [11,'der Markt','deːɐ̯ maʁkt','market','A place where people sell goods at stalls.','Heute ist <b>Markt</b>.','Today is market day.'],
  [null,'besichtigen','bəˈzɪçtɪɡn̩','to tour','To visit a place and look around.','Wir <b>besichtigen</b> das Schloss.','We’re touring the castle.'],
  [1,'das Gleis','das ɡlaɪ̯s','track','The rails a train runs on.','Der Zug fährt von <b>Gleis</b> drei.','The train leaves from track three.'],
  [null,'es schneit','ɛs ʃnaɪ̯t','it’s snowing','Snow is falling from the sky.','<b>Es schneit</b> seit gestern.','It’s been snowing since yesterday.'],
  [null,'abschließen','ˈapˌʃliːsn̩','to lock','To secure something with a lock.','Ich muss das Rad <b>abschließen</b>.','I have to lock the bike.'],
  [null,'sich aufwärmen','zɪç ˈaʊ̯fˌvɛʁmən','to warm up','To get warm after being cold.','Ich <b>wärme mich</b> im Café <b>auf</b>.','I’m warming up in the café.'],
  [9,'die Aussicht','diː ˈaʊ̯sˌzɪçt','view','What you can see from a particular place.','Genieß <b>die Aussicht</b>!','Enjoy the view!'],
  [null,'am Meer','am meːɐ̯','by the sea','Near the coast.','Wir wohnen <b>am Meer</b>.','We live by the sea.'],
  [null,'gemütlich','ɡəˈmyːtlɪç','cozy','Warm, pleasant and comfortable.','Hier ist es <b>gemütlich</b>.','It’s cozy here.'],

  [12,'der Herbst','deːɐ̯ hɛʁpst','autumn','The season between summer and winter.','Ich liebe den <b>Herbst</b>.','I love autumn.'],
  [3,'der Weg','deːɐ̯ veːk','path','A route you can walk along.','<b>Der Weg</b> ist steil.','The path is steep.'],
  [null,'abfahren','ˈapˌfaːʁən','to depart','To leave a station or starting point.','Wann <b>fährt</b> der Zug <b>ab</b>?','When does the train leave?'],
  [4,'der Duft','deːɐ̯ dʊft','scent','A pleasant smell.','Ich mag den <b>Duft</b> von Brot.','I like the smell of bread.'],
  [11,'der Abend','deːɐ̯ ˈaːbn̩t','evening','The part of the day before night.','Am <b>Abend</b> gehen wir aus.','We go out in the evening.'],
  [12,'der Wald','deːɐ̯ valt','forest','A large area full of trees.','Wir laufen durch den <b>Wald</b>.','We walk through the forest.'],
  [10,'das Boot','das boːt','boat','A small craft for traveling on water.','<b>Das Boot</b> liegt im Hafen.','The boat is in the harbor.'],
  [null,'sich spiegeln','zɪç ˈʃpiːɡl̩n','to be reflected','To appear as an image on a surface.','Die Berge <b>spiegeln sich</b> im See.','The mountains are reflected in the lake.'],
  [12,'der Turm','deːɐ̯ tʊʁm','tower','A tall, narrow structure.','<b>Der Turm</b> ist sehr hoch.','The tower is very tall.']
].map(([picture,word,ipa,meaning,definition,example,translation], index) =>
  ({id:9+index, picture, word, ipa, meaning, definition, example, translation}))
