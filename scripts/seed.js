import { prisma } from "../db.js";

const STORY_TITLE = "Cinderella: The Slipper Was a Lie";

const scenesData = [
  {
    key: "kitchen",
    title: "The Kitchen Prison",
    body: `Cinderella was scrubbing the royal invitation off the kitchen floor when a letter arrived. The King was hosting a ball, and every unmarried woman in the kingdom was invited. Her stepsisters screamed with excitement while her stepmother immediately gave Cinderella 47 new chores, including polishing a spoon that had not even been invented yet. As Cinderella stared sadly at the invitation, a tiny mouse wearing a business tie approached her. "Madam, I represent the Mouse Workers Union. We demand better working conditions." Before she could answer, a mysterious blue light appeared outside the window. Tonight was about to become very strange.`,
    isEnding: false,
  },
  {
    key: "godmother",
    title: "The Fairy Godmother's Contract",
    body: `A woman appeared in a cloud of glitter and introduced herself as the Fairy Godmother. "I can take you to the ball! But first, sign here." Cinderella looked at the contract. It was 86 pages long, with terms covering pumpkin rental fees, shoe insurance and mysterious royal obligations. The Fairy Godmother smiled suspiciously and assured her that it was all standard magical paperwork. Cinderella noticed that the woman was holding a calculator. "Magic has become very expensive these days," she whispered. Cinderella began to wonder whether this was really a fairy tale or a business transaction.`,
    isEnding: false,
  },
  {
    key: "ball",
    title: "The Royal Ball",
    body: `The palace was magnificent. Chandeliers sparkled, musicians played and nobles pretended to enjoy conversations about taxes. Cinderella entered wearing a beautiful dress, and the Prince immediately noticed her. He walked towards her, tripped over his own cape and landed inside a decorative fountain. "That was intentional," he announced. He introduced himself as Prince Charming, although Cinderella noticed that he kept checking his reflection in a spoon. Suddenly, the palace announcement system crackled: "Attention! The palace has lost its emergency glass slipper. Please remain calm."`,
    isEnding: false,
  },
  {
    key: "mice",
    title: "The Mouse Revolution",
    body: `Cinderella's animal friends had been planning something extraordinary. The mice had formed a secret organisation called M.O.U.S.E., meaning Mice Organised Under Strong Employment. Their leader, Sir Whiskers, revealed their plan to stop sewing dresses for free and demand cheese, holidays and dental insurance. They had also discovered something shocking: the Prince was secretly terrified of mice. "With this information, we can negotiate directly with the Crown," Sir Whiskers declared. Cinderella stared at her friends in disbelief. Apparently, her mice were better at politics than most humans.`,
    isEnding: false,
  },
  {
    key: "midnight",
    title: "The Midnight Disaster",
    body: `The clock struck twelve, and Cinderella's carriage began turning back into a pumpkin. Her beautiful dress started disappearing in a cloud of glitter, but something was terribly wrong. Her left shoe remained on her foot while the right one began floating in the air, spinning like a helicopter. The Fairy Godmother appeared in a panic. "Oh dear. I may have accidentally activated the experimental footwear spell." The Prince ran towards Cinderella but slipped on a magical pumpkin seed. Cinderella had only seconds to decide what to do next.`,
    isEnding: false,
  },
  {
    key: "investigation",
    title: "The Slipper Investigation",
    body: `The Prince announced that he would search the entire kingdom for the mysterious woman. A royal investigation team arrived, but their methods were questionable. First, they tried the slipper on every woman in the kingdom. Then they hired a detective. Finally, someone suggested asking the slipper directly. To everyone's surprise, the slipper suddenly whispered, "I know who she is, but I have conditions." The Prince fainted immediately. Meanwhile, Cinderella discovered a tiny crown engraved underneath the slipper. This was clearly no ordinary shoe.`,
    isEnding: false,
  },
  {
    key: "interview",
    title: "The Royal Interview",
    body: `Cinderella finally stood before the Prince, who looked unusually nervous. "I have been searching for you everywhere. I would like you to become my wife," he announced. Cinderella raised an eyebrow. "Do you love me, or do you simply want to avoid explaining why you spent three weeks searching for a shoe?" The Prince hesitated before admitting that the royal family had a serious problem: nobody wanted to manage the kingdom's finances. He needed someone organised to help him. Cinderella stared at him in disbelief. "Is this a marriage proposal or a job interview?"`,
    isEnding: false,
  },
  {
    key: "endingMarriage",
    title: "Happily Ever After... Unemployed",
    body: `Cinderella accepted the proposal, and the wedding was magnificent. The kingdom celebrated for seven days, but on the first morning of their marriage, Cinderella discovered that the royal treasury was empty. The palace had 47 unpaid bills, the royal horses were on strike and the Prince had spent the entire budget on decorative mirrors. Cinderella immediately reorganised the kingdom's finances and became Queen, Chief Financial Officer and Minister of Common Sense. The Prince was assigned an internship in the royal kitchen but was fired after burning toast. And they lived financially responsible ever after.`,
    isEnding: true,
  },
  {
    key: "endingSlipper",
    title: "Long Live the Slipper",
    body: `The glass slipper began glowing and suddenly announced, "I have waited centuries for this moment." It revealed that it was the true source of the Fairy Godmother's magic and that the Fairy Godmother had been pretending to own its powers all along. The slipper floated towards the throne and declared itself Queen. The Prince immediately tried to negotiate, but the slipper sentenced him to polish 10,000 pairs of shoes. Cinderella was appointed Minister of Footwear and given unlimited access to the royal wardrobe. The kingdom entered a new era of footwear-based government. Long live the Slipper Queen!`,
    isEnding: true,
  },
  {
    key: "endingTaxi",
    title: "Cinderella's Exit Strategy",
    body: `Cinderella looked at the Prince, the palace and the enormous pile of royal paperwork before calmly replying, "No, thank you." She walked outside, climbed into her pumpkin carriage and discovered that the Fairy Godmother had accidentally given it the ability to travel between kingdoms. An idea immediately came to her. She started the first luxury pumpkin taxi company, which soon expanded into royal deliveries, magical transport and emergency midnight services. Within a year, Cinderella had become the richest woman in the kingdom. The Prince eventually applied for a job, but his application was rejected because he had no professional experience. Cinderella bought the palace and began planning an international expansion.`,
    isEnding: true,
  },
];

const choicesData = [
  ["kitchen", "Ask the mysterious Fairy Godmother for help.", "godmother"],
  ["kitchen", "Trust the mice and join their secret plan.", "mice"],

  ["godmother", "Sign the suspicious contract and go to the ball.", "ball"],
  [
    "godmother",
    "Refuse the contract and investigate the mice's discovery.",
    "mice",
  ],

  ["ball", "Follow the Prince into the palace garden.", "midnight"],
  [
    "ball",
    "Investigate the mysterious announcement about the slipper.",
    "investigation",
  ],

  ["mice", "Let the mice negotiate with the royal family.", "investigation"],
  ["mice", "Use the secret passage to confront the Prince.", "interview"],

  ["midnight", "Find the Prince and demand an explanation.", "interview"],
  [
    "midnight",
    "Follow the floating slipper and discover its secret.",
    "investigation",
  ],

  ["investigation", "Reveal the slipper's secret to the Prince.", "interview"],
  [
    "investigation",
    "Accept the slipper's offer and crown it Queen.",
    "endingSlipper",
  ],

  [
    "interview",
    "Accept the Prince's proposal and take control of the palace.",
    "endingMarriage",
  ],
  ["interview", "Reject the Prince and start your own business.", "endingTaxi"],
];

async function seed() {
  const result = await prisma.$transaction(async (tx) => {
    const existingStory = await tx.story.findFirst({
      where: { title: STORY_TITLE },
    });

    if (existingStory) {
      await tx.playthrough.deleteMany({
        where: { storyId: existingStory.id },
      });

      await tx.story.delete({
        where: { id: existingStory.id },
      });
    }

    const story = await tx.story.create({
      data: {
        title: STORY_TITLE,
        summary:
          "Forget everything you know about Cinderella. Follow unexpected paths, question magical contracts and discover three ridiculous endings.",
        published: false,
      },
    });

    const sceneIds = {};

    for (const sceneData of scenesData) {
      const scene = await tx.scene.create({
        data: {
          title: sceneData.title,
          body: sceneData.body,
          isEnding: sceneData.isEnding,
          storyId: story.id,
        },
      });

      sceneIds[sceneData.key] = scene.id;
    }

    for (const [from, label, to] of choicesData) {
      await tx.choice.create({
        data: {
          label,
          fromSceneId: sceneIds[from],
          toSceneId: sceneIds[to],
        },
      });
    }

    await tx.story.update({
      where: { id: story.id },
      data: {
        startSceneId: sceneIds.kitchen,
        published: true,
      },
    });

    return {
      storyId: story.id,
      scenes: scenesData.length,
      choices: choicesData.length,
    };
  });

  console.log("Cinderella seed completed successfully!");
  console.log(`Story ID: ${result.storyId}`);
  console.log(`Scenes: ${result.scenes}`);
  console.log(`Choices: ${result.choices}`);
  console.log("Endings: 3");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
