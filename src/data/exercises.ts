import { ExerciseVariation } from '../types/models';

export const EXERCISES: ExerciseVariation[] = [
  // ===========================================================================
  // BEGINNER (3)
  // ===========================================================================
  {
    id: 'wall',
    difficulty: 'beginner',
    accentKey: 'emerald',
    name: { en: 'Wall Push-Up', tr: 'Duvar Şınavı' },
    shortName: { en: 'Wall', tr: 'Duvar' },
    summary: {
      en: 'High-incline standing variation ideal for joint warm-up, rehab, and building strict plank bracing.',
      tr: 'Eklem ısınması, rehabilitasyon ve düzgün plank hizası kazanmak için ideal yüksek eğimli başlangıç varyasyonu.',
    },
    biomechanics: {
      inclineDeg: 70,
      elbowAngleDeg: 45,
      handSpacingRatio: 1.0,
      handRotationDeg: 0,
      animationType: 'wall',
      spacingLabel: { en: '1.0× Shoulder', tr: '1.0× Omuz' },
      inclineLabel: { en: 'Incline +70°', tr: 'Eğim +70°' },
    },
    muscles: {
      upperChest: 45,
      midLowerChest: 60,
      triceps: 55,
      frontDelts: 50,
      core: 40,
    },
    formCues: {
      en: [
        'Place palms flat on the wall at chest height, shoulder-width apart.',
        'Keep heels grounded or slightly raised with a straight head-to-ankle line.',
        'Tuck elbows roughly 45° as your chest approaches the wall, then press smoothly.',
      ],
      tr: [
        'Avuç içlerini göğüs hizasında, omuz genişliğinde duvara düz yerleştir.',
        'Baştan ayak bileğine kadar düz bir çizgi koru; kalçayı geriye kırma.',
        'Göğsün duvara yaklaşırken dirsekleri yaklaşık 45° açıda tut ve kontrollü it.',
      ],
    },
    commonMistakes: {
      en: [
        'Standing too close to the wall so there is no resistance.',
        'Shrugging shoulders toward the ears instead of depressing shoulder blades.',
      ],
      tr: [
        'Duvara çok yakın durup direnci sıfırlamak.',
        'Kürek kemiklerini sabit tutmak yerine omuzları kulaklara doğru kaldırmak.',
      ],
    },
    easierIds: [],
    harderIds: ['incline', 'knee'],
  },
  {
    id: 'incline',
    difficulty: 'beginner',
    accentKey: 'emerald',
    name: { en: 'Incline Push-Up', tr: 'Eğimli (Yüksek) Şınav' },
    shortName: { en: 'Incline', tr: 'Eğimli' },
    summary: {
      en: 'Hands elevated on a bench or sturdy box to reduce bodyweight load while emphasizing lower chest.',
      tr: 'Eller sehpa veya sağlam bir yükseltide; vücut ağırlığı yükünü azaltarak alt göğse odaklanır.',
    },
    biomechanics: {
      inclineDeg: 35,
      elbowAngleDeg: 45,
      handSpacingRatio: 1.05,
      handRotationDeg: 0,
      animationType: 'incline',
      spacingLabel: { en: '1.05× Shoulder', tr: '1.05× Omuz' },
      inclineLabel: { en: 'Incline +35°', tr: 'Eğim +35°' },
    },
    muscles: {
      upperChest: 42,
      midLowerChest: 78,
      triceps: 65,
      frontDelts: 52,
      core: 58,
    },
    formCues: {
      en: [
        'Grip the edge of a stable bench at chest level with straight wrists.',
        'Lower your sternum toward the bench edge with elbows at 45°.',
        'Squeeze glutes and core tightly to maintain a rigid diagonal plank.',
      ],
      tr: [
        'Sağlam bir sehpanın kenarını bilekler düz kalacak şekilde göğüs hizasında kavra.',
        'Dirsekler 45° açıda iken göğüs kafesini sehpa kenarına indir.',
        'Gergin bir çapraz plank için kalça ve karın kaslarını sıkı tut.',
      ],
    },
    commonMistakes: {
      en: [
        'Letting hips sag below the diagonal line at the bottom.',
        'Aiming the neck or face toward the bench instead of the lower chest.',
      ],
      tr: [
        'Alt noktada kalçanın aşağı sarkmasına izin vermek.',
        'Alt göğüs yerine yüzü veya boynu sehpaya yaklaştırmak.',
      ],
    },
    easierIds: ['wall'],
    harderIds: ['knee', 'standard'],
  },
  {
    id: 'knee',
    difficulty: 'beginner',
    accentKey: 'emerald',
    name: { en: 'Knee Push-Up', tr: 'Diz Üstü Şınav' },
    shortName: { en: 'Knee', tr: 'Diz Üstü' },
    summary: {
      en: 'Floor push-up scaled to ~60% bodyweight load to build full range of motion before strict standard reps.',
      tr: 'Tam hareket açıklığına alışmak için vücut ağırlığını yaklaşık %60’a düşüren zemin şınavı.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 45,
      handSpacingRatio: 1.0,
      handRotationDeg: 0,
      animationType: 'knee',
      spacingLabel: { en: '1.0× Shoulder', tr: '1.0× Omuz' },
      inclineLabel: { en: 'Flat 0° (Knees)', tr: 'Düz 0° (Diz)' },
    },
    muscles: {
      upperChest: 52,
      midLowerChest: 74,
      triceps: 70,
      frontDelts: 58,
      core: 55,
    },
    formCues: {
      en: [
        'Align shoulders, hips, and knees in a single straight line—avoid tabletop hips.',
        'Place hands slightly outside shoulder width under the chest.',
        'Lower until chest hovers near the floor, then drive through the palms.',
      ],
      tr: [
        'Omuz, kalça ve dizleri tek düz çizgide hizala — kalçayı geride bırakma.',
        'Elleri omuz genişliğinin hafif dışında, göğüs hizasında konumlandır.',
        'Göğüs yere yaklaşana kadar in ve avuç içleriyle güçlü şekilde it.',
      ],
    },
    commonMistakes: {
      en: [
        'Bending at the hips so glutes stick up in the air.',
        'Stopping halfway down instead of training full depth.',
      ],
      tr: [
        'Kalçadan bükülerek kalçayı havada bırakmak.',
        'Tam derinliğe inmeden yarı yolda geri dönmek.',
      ],
    },
    easierIds: ['incline'],
    harderIds: ['standard'],
  },

  // ===========================================================================
  // INTERMEDIATE (5)
  // ===========================================================================
  {
    id: 'standard',
    difficulty: 'intermediate',
    accentKey: 'volt',
    name: { en: 'Standard Push-Up', tr: 'Standart Şınav' },
    shortName: { en: 'Standard', tr: 'Standart' },
    summary: {
      en: 'The foundational horizontal press for balanced chest, triceps, front deltoid, and anti-extension core strength.',
      tr: 'Göğüs, triceps, ön omuz ve karın stabilizasyonu için temel yatay itiş hareketi.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 45,
      handSpacingRatio: 1.05,
      handRotationDeg: 0,
      animationType: 'standard',
      spacingLabel: { en: '1.05× Shoulder', tr: '1.05× Omuz' },
      inclineLabel: { en: 'Flat 0°', tr: 'Düz 0°' },
    },
    muscles: {
      upperChest: 68,
      midLowerChest: 90,
      triceps: 82,
      frontDelts: 72,
      core: 78,
    },
    formCues: {
      en: [
        'Stack wrists under shoulders and screw hands slightly outward for shoulder stability.',
        'Keep elbows at ~45° from torso (arrow shape, not a wide T).',
        'Touch chest or nose smoothly at the bottom while keeping glutes and abs locked.',
      ],
      tr: [
        'Bilekleri omuzların altına hizala ve omuz stabilitesi için elleri zemine sabitle.',
        'Dirsekleri gövdeden ~45° açıda tut (T şekli yerine ok şekli).',
        'Karın ve kalçayı sıkı tutarak göğüs veya burun temasına kadar kontrollü in.',
      ],
    },
    commonMistakes: {
      en: [
        'Flaring elbows to 90°, putting excessive stress on the front shoulder capsule.',
        'Dropping the head forward to fake depth while hips sag.',
      ],
      tr: [
        'Dirsekleri 90° dışa açarak ön omuz eklemine aşırı yük bindirmek.',
        'Kalça sarkarken sadece başı öne eğerek derinlik yapmış gibi görünmek.',
      ],
    },
    easierIds: ['incline', 'knee'],
    harderIds: ['wide', 'diamond', 'decline'],
  },
  {
    id: 'wide',
    difficulty: 'intermediate',
    accentKey: 'amber',
    name: { en: 'Wide Push-Up', tr: 'Geniş Şınav' },
    shortName: { en: 'Wide', tr: 'Geniş' },
    summary: {
      en: 'Wider hand stance increases horizontal adduction torque across the outer and mid pectorals.',
      tr: 'Daha geniş el açıklığı dış ve orta göğüs liflerindeki yatay gerilimi artırır.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 62,
      handSpacingRatio: 1.55,
      handRotationDeg: -15,
      animationType: 'wide',
      spacingLabel: { en: '1.55× Shoulder', tr: '1.55× Omuz' },
      inclineLabel: { en: 'Flat 0°', tr: 'Düz 0°' },
    },
    muscles: {
      upperChest: 72,
      midLowerChest: 96,
      triceps: 58,
      frontDelts: 76,
      core: 72,
    },
    formCues: {
      en: [
        'Place hands ~1.5× shoulder width with fingers turned slightly outward (15°).',
        'Keep elbows tracking slightly behind wrists—never hyper-flared above shoulder line.',
        'Control the eccentric stretch across the pecs before driving inward and up.',
      ],
      tr: [
        'Elleri omuz genişliğinin ~1.5 katı aç, parmakları hafifçe dışa (15°) çevir.',
        'Dirsekleri omuz çizgisinin üstüne kaçırmadan kontrollü geride tut.',
        'Göğüsteki esnemeyi hissederek kontrollü in, sonra içe doğru sıkıştırarak it.',
      ],
    },
    commonMistakes: {
      en: [
        'Going excessively wide, causing sharp anterior shoulder pinching.',
        'Bouncing out of the bottom without pausing under tension.',
      ],
      tr: [
        'Elleri aşırı geniş koyup ön omuzda sıkışma yaratmak.',
        'Alt noktada kontrolü bırakıp zıplayarak kalkmak.',
      ],
    },
    easierIds: ['standard'],
    harderIds: ['archer'],
  },
  {
    id: 'diamond',
    difficulty: 'intermediate',
    accentKey: 'cyan',
    name: { en: 'Diamond Push-Up', tr: 'Elmas Şınav' },
    shortName: { en: 'Diamond', tr: 'Elmas' },
    summary: {
      en: 'Close-grip triangle hand stance maximizing triceps brachii and inner sternal pectoral recruitment.',
      tr: 'Dar üçgen el konumu ile triceps ve iç göğüs aktivasyonunu zirveye çıkarır.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 35,
      handSpacingRatio: 0.3,
      handRotationDeg: 35,
      animationType: 'diamond',
      spacingLabel: { en: '0.3× Shoulder', tr: '0.3× Omuz' },
      inclineLabel: { en: 'Flat 0°', tr: 'Düz 0°' },
    },
    muscles: {
      upperChest: 60,
      midLowerChest: 85,
      triceps: 96,
      frontDelts: 65,
      core: 74,
    },
    formCues: {
      en: [
        'Form a diamond beneath your lower sternum with thumbs and index fingers touching.',
        'Keep elbows tucked close (~35°) as you lower your chest toward your hands.',
        'Lock out strongly through the triceps at the top without shrugging.',
      ],
      tr: [
        'Başparmak ve işaret parmaklarını alt göğüs hizasında elmas şeklinde birleştir.',
        'Göğsünü ellerine indirirken dirsekleri gövdeye yakın (~35°) tut.',
        'Üst noktada omuzları kaldırmadan tricepslerle tam kilitleme yap.',
      ],
    },
    commonMistakes: {
      en: [
        'Placing the diamond under the face instead of the chest, straining elbows.',
        'Flaring elbows out to 90° on the way up.',
      ],
      tr: [
        'Elmas konumunu göğüs yerine yüz altına koyup dirseklere yük bindirmek.',
        'İterken dirsekleri 90° dışa doğru açmak.',
      ],
    },
    easierIds: ['standard'],
    harderIds: ['archer', 'pseudo-planche'],
  },
  {
    id: 'decline',
    difficulty: 'intermediate',
    accentKey: 'amber',
    name: { en: 'Decline Push-Up', tr: 'Ayaklar Yüksekte (Decline) Şınav' },
    shortName: { en: 'Decline', tr: 'Decline' },
    summary: {
      en: 'Feet elevated to shift load upward onto the clavicular (upper) chest and anterior deltoids.',
      tr: 'Ayaklar yükseltilerek ağırlık merkezi üst göğüs ve ön omuzlara kaydırılır.',
    },
    biomechanics: {
      inclineDeg: -25,
      elbowAngleDeg: 42,
      handSpacingRatio: 1.05,
      handRotationDeg: 0,
      animationType: 'decline',
      spacingLabel: { en: '1.05× Shoulder', tr: '1.05× Omuz' },
      inclineLabel: { en: 'Decline −25°', tr: 'Eğim −25°' },
    },
    muscles: {
      upperChest: 94,
      midLowerChest: 80,
      triceps: 78,
      frontDelts: 88,
      core: 82,
    },
    formCues: {
      en: [
        'Elevate toes on a 35–50 cm bench and keep pelvis tucked—no lower-back arch.',
        'Lower your upper chest smoothly between hands at a 42° elbow angle.',
        'Maintain a neutral neck looking slightly ahead of your fingertips.',
      ],
      tr: [
        'Ayak uçlarını 35–50 cm yüksekliğe koy, bel çukurunu önlemek için karnı sık.',
        'Dirsekler 42° açıda iken üst göğsünü ellerinin arasına kontrollü indir.',
        'Boynu nötr tut; bakışlarını parmak uçlarının hafif ilerisinde sabitle.',
      ],
    },
    commonMistakes: {
      en: [
        'Hyperextending the lower back due to weak core bracing.',
        'Using a box so high that the movement turns into an uncontrolled pike.',
      ],
      tr: [
        'Karın sıkılmadığı için belin aşırı çukurlaşması.',
        'Çok yüksek bir sehpa kullanıp hareketi kontrolsüz pike şınavına çevirmek.',
      ],
    },
    easierIds: ['standard'],
    harderIds: ['pike', 'pseudo-planche'],
  },
  {
    id: 'pike',
    difficulty: 'intermediate',
    accentKey: 'cyan',
    name: { en: 'Pike Push-Up', tr: 'Pike (Omuz) Şınavı' },
    shortName: { en: 'Pike', tr: 'Pike' },
    summary: {
      en: 'Inverted-V vertical pressing pattern targeting front deltoids, upper chest, and handstand strength.',
      tr: 'Ters V pozisyonunda dikey itiş yaparak ön omuz, üst göğüs ve amut kuvveti geliştirir.',
    },
    biomechanics: {
      inclineDeg: -55,
      elbowAngleDeg: 40,
      handSpacingRatio: 1.0,
      handRotationDeg: 0,
      animationType: 'pike',
      spacingLabel: { en: '1.0× Shoulder', tr: '1.0× Omuz' },
      inclineLabel: { en: 'Pike 60° Hip', tr: 'Pike 60° Kalça' },
    },
    muscles: {
      upperChest: 82,
      midLowerChest: 45,
      triceps: 84,
      frontDelts: 98,
      core: 75,
    },
    formCues: {
      en: [
        'Hinge hips high into an inverted V with legs as straight as hamstring mobility allows.',
        'Dive forward so the top of your head aims ahead of your hands, forming a tripod.',
        'Keep elbows tucked inward (40°) as you press vertically back to lockout.',
      ],
      tr: [
        'Kalçayı yukarı kaldırarak ters V (pike) pozisyonu al; bacakları olabildiğince düz tut.',
        'Başının tepesini ellerinin arasına değil hafif ilerisine indirerek üçgen oluştur.',
        'Dirsekleri içe (40°) yakın tutup dikey eksende tam kilitlemeye it.',
      ],
    },
    commonMistakes: {
      en: [
        'Dropping straight down between the hands instead of leaning forward into a tripod.',
        'Flaring elbows wide and losing shoulder alignment.',
      ],
      tr: [
        'Öne üçgen yapmadan başı direkt ellerin arasına indirmek.',
        'Dirsekleri yana açarak omuz hizasını bozmak.',
      ],
    },
    easierIds: ['decline'],
    harderIds: ['pseudo-planche'],
  },

  // ===========================================================================
  // ADVANCED (4)
  // ===========================================================================
  {
    id: 'archer',
    difficulty: 'advanced',
    accentKey: 'violet',
    name: { en: 'Archer Push-Up', tr: 'Okçu (Archer) Şınavı' },
    shortName: { en: 'Archer', tr: 'Okçu' },
    summary: {
      en: 'Asymmetric unilateral-bias press where one arm bends deeply while the assisting arm stays straight.',
      tr: 'Bir kol tam bükülürken destek kolunun düz kaldığı asimetrik tek kol geçiş şınavı.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 40,
      handSpacingRatio: 1.8,
      handRotationDeg: -35,
      animationType: 'archer',
      spacingLabel: { en: '1.8× Asymmetric', tr: '1.8× Asimetrik' },
      inclineLabel: { en: 'Flat 0° Shift', tr: 'Düz 0° Kaydırma' },
    },
    muscles: {
      upperChest: 82,
      midLowerChest: 95,
      triceps: 88,
      frontDelts: 84,
      core: 88,
    },
    formCues: {
      en: [
        'Set hands very wide with fingers angled 45° outward for wrist comfort.',
        'Shift your chest smoothly over one working hand while keeping the opposite arm straight.',
        'Keep shoulders and hips square to the floor—resist twisting.',
      ],
      tr: [
        'Bilek konforu için elleri çok geniş aç ve parmakları 45° dışa çevir.',
        'Diğer kolu düz tutarak göğsünü tek çalışan elin üzerine kontrollü kaydır.',
        'Gövdenin dönmesini engellemek için omuz ve kalçayı yere paralel tut.',
      ],
    },
    commonMistakes: {
      en: [
        'Bending the straight assisting arm to turn it into a regular wide push-up.',
        'Twisting hips away from the working side.',
      ],
      tr: [
        'Düz kalması gereken destek kolunu bükerek hareketi geniş şınava çevirmek.',
        'Kalçayı çalışan taraftan yana doğru döndürmek.',
      ],
    },
    easierIds: ['wide', 'diamond'],
    harderIds: ['one-arm'],
  },
  {
    id: 'clap',
    difficulty: 'advanced',
    accentKey: 'coral',
    name: { en: 'Clap / Plyometric Push-Up', tr: 'Alkışlı / Pliometrik Şınav' },
    shortName: { en: 'Clap / Plyo', tr: 'Pliometrik' },
    summary: {
      en: 'Explosive ballistic push-up developing fast-twitch upper-body power and reactive landing control.',
      tr: 'Üst vücutta patlayıcı güç ve hızlı kasılan kas liflerini geliştiren balistik şınav.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 45,
      handSpacingRatio: 1.05,
      handRotationDeg: 0,
      animationType: 'clap',
      spacingLabel: { en: '1.05× Explosive', tr: '1.05× Patlayıcı' },
      inclineLabel: { en: 'Flat 0° Flight', tr: 'Düz 0° Sıçrama' },
    },
    muscles: {
      upperChest: 80,
      midLowerChest: 94,
      triceps: 90,
      frontDelts: 82,
      core: 90,
    },
    formCues: {
      en: [
        'Lower with control, then explode upward with maximum bar-speed intent.',
        'Execute a crisp clap at peak height and absorb the landing through soft bent elbows.',
        'Keep core rock-solid in midair—never pike hips to fake height.',
      ],
      tr: [
        'Kontrollü in, ardından maksimum hızla patlayıcı şekilde kendini yukarı fırlat.',
        'Tepe noktada hızlı bir alkış yap ve inişi hafif bükülü dirseklerle yumuşak karşıla.',
        'Havadayken yüksekliği hileyle artırmak için kalçayı kırma; gövdeyi tek parça tut.',
      ],
    },
    commonMistakes: {
      en: [
        'Landing on locked-out elbows, jarring wrists and joints.',
        'Performing high reps when fatigued and losing explosive power.',
      ],
      tr: [
        'Tam kilitli dirseklerle sert iniş yapıp bileklere darbe bindirmek.',
        'Yorgunken yüksek tekrara zorlayıp patlayıcı formu kaybetmek.',
      ],
    },
    easierIds: ['standard'],
    harderIds: ['pseudo-planche', 'one-arm'],
  },
  {
    id: 'pseudo-planche',
    difficulty: 'advanced',
    accentKey: 'violet',
    name: { en: 'Pseudo-Planche Push-Up', tr: 'Pseudo-Planche Şınavı' },
    shortName: { en: 'Pseudo-Planche', tr: 'Planche' },
    summary: {
      en: 'Calisthenics straight-body lean placing hands near the waist for brutal anterior delt & upper chest load.',
      tr: 'Eller bele yakın ve omuzlar ileride; ön omuz, üst göğüs ve karına yüksek kalistenik yük bindirir.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 25,
      handSpacingRatio: 0.9,
      handRotationDeg: -45,
      animationType: 'pseudoPlanche',
      spacingLabel: { en: 'Waist • −45° Out', tr: 'Bel Hizası • −45°' },
      inclineLabel: { en: 'Forward Lean', tr: 'Öne Eğim' },
    },
    muscles: {
      upperChest: 92,
      midLowerChest: 82,
      triceps: 85,
      frontDelts: 99,
      core: 95,
    },
    formCues: {
      en: [
        'Turn fingers 45° outward (or backward) and place palms near your lower ribs/waist.',
        'Protract shoulder blades and lean shoulders far ahead of your wrists throughout the entire rep.',
        'Keep elbows glued close to your ribs (~25°) on both descent and press.',
      ],
      tr: [
        'Parmakları 45° dışa (veya geriye) çevirip elleri alt kaburga/bel hizasına yerleştir.',
        'Tüm tekrar boyunca kürek kemiklerini ileri it ve omuzları bileklerin ilerisinde tut.',
        'İniş ve itişte dirsekleri kaburgalara yakın (~25°) sabitle.',
      ],
    },
    commonMistakes: {
      en: [
        'Shifting weight backward on the way up so shoulders return over the hands.',
        'Skipping wrist warm-ups before heavy forward leans.',
      ],
      tr: [
        'Yukarı iterken ağırlığı geriye kaydırıp öne eğimi kaybetmek.',
        'Bilek ısınması yapmadan yüksek açılı öne eğilmek.',
      ],
    },
    easierIds: ['decline', 'diamond'],
    harderIds: ['one-arm'],
  },
  {
    id: 'one-arm',
    difficulty: 'advanced',
    accentKey: 'violet',
    name: { en: 'One-Arm Push-Up', tr: 'Tek Kol Şınav' },
    shortName: { en: 'One-Arm', tr: 'Tek Kol' },
    summary: {
      en: 'Pinnacle unilateral pushing feat requiring maximal chest/triceps force and anti-rotation core torque.',
      tr: 'Maksimal göğüs/triceps kuvveti ve anti-rotasyon karın kontrolü gerektiren zirve tek kol şınavı.',
    },
    biomechanics: {
      inclineDeg: 0,
      elbowAngleDeg: 30,
      handSpacingRatio: 0.15,
      handRotationDeg: 0,
      animationType: 'oneArm',
      spacingLabel: { en: 'Single Center', tr: 'Tek Merkez El' },
      inclineLabel: { en: 'Flat 0° Unilateral', tr: 'Düz 0° Tek Kol' },
    },
    muscles: {
      upperChest: 88,
      midLowerChest: 98,
      triceps: 98,
      frontDelts: 92,
      core: 99,
    },
    formCues: {
      en: [
        'Place working hand directly beneath your sternum and widen your feet for a stable tripod.',
        'Rest the free hand behind your lower back and brace obliques hard to keep hips level.',
        'Keep the working elbow tucked (~30°) and drive through the whole palm.',
      ],
      tr: [
        'Çalışan eli göğüs kafesinin tam altına koy, sağlam taban için ayakları geniş aç.',
        'Serbest eli belinin arkasına al ve kalçayı düz tutmak için yan karın kaslarını kilitle.',
        'Çalışan dirseği gövdeye yakın (~30°) tutarak tüm avuç içiyle güçlü it.',
      ],
    },
    commonMistakes: {
      en: [
        'Excessively rotating the chest sideways instead of keeping shoulders square.',
        'Dropping only a few inches instead of training controlled range.',
      ],
      tr: [
        'Omuzları yere paralel tutmak yerine gövdeyi aşırı yana çevirmek.',
        'Kontrollü derinliğe inmeden sadece birkaç santim esnemek.',
      ],
    },
    easierIds: ['archer', 'pseudo-planche'],
    harderIds: [],
  },
];

export function getExerciseById(id: string): ExerciseVariation {
  return EXERCISES.find((e) => e.id === id) ?? EXERCISES[3]; // default Standard
}
