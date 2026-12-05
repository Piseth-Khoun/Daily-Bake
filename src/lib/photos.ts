export const photos = {
  hero: { src: "/photos/hero-brunch.jpg", alt: "Pancakes, avocado toast and coffee on a sunny brunch table", width: 1400, height: 1200 },
  loaf: { src: "/photos/loaf.jpg", alt: "A lemon and poppy seed loaf sliced on a plate", width: 900, height: 700 },
  bowl: { src: "/photos/rainbow-bowl.jpg", alt: "A colourful bowl of roast squash, chickpeas and tahini", width: 900, height: 700 },
  bun: { src: "/photos/cinnamon-bun.jpg", alt: "A glazed cardamom cinnamon bun", width: 900, height: 700 },
  brownie: { src: "/photos/brownie.jpg", alt: "A chocolate brownie with toasted hazelnuts", width: 900, height: 700 },
  galette: { src: "/photos/galette.jpg", alt: "A seasonal fruit galette on a plate", width: 900, height: 700 },
  coffee: { src: "/photos/coffee-pour.jpg", alt: "A barista pouring leaf latte art into a flat white", width: 900, height: 700 },
  room1: { src: "/photos/room-1.jpg", alt: "A sunny café interior with plants and wooden chairs", width: 1400, height: 900 },
  room2: { src: "/photos/room-2.jpg", alt: "Green café tiles with a cake dome and cups", width: 1400, height: 900 },
  room3: { src: "/photos/room-3.jpg", alt: "Two flat whites and a bun by a sunny window", width: 1400, height: 900 },
  room4: { src: "/photos/room-4.jpg", alt: "A Brighton shopfront with chairs outside", width: 1400, height: 900 },
  room5: { src: "/photos/room-5.jpg", alt: "Fresh buns cooling on a baking shelf", width: 1400, height: 900 },
  cake: { src: "/photos/cake-lemon.jpg", alt: "A lemon and elderflower celebration cake with flowers", width: 900, height: 900 },
  cake2: { src: "/photos/cake-2.jpg", alt: "A chocolate and orange celebration cake", width: 900, height: 900 },
  cake3: { src: "/photos/cake-3.jpg", alt: "A two tier wedding cake decorated with berries", width: 900, height: 900 },
  cake4: { src: "/photos/cake-4.jpg", alt: "A simple vanilla cake with a candle", width: 900, height: 900 },
} as const;

export type PhotoKey = keyof typeof photos;
