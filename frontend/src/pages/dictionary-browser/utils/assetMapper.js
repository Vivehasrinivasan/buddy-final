/**
 * Comprehensive Asset mapper utility for dictionary browser
 * Maps all available images and GIFs from the assets folder including letters and words
 */

// Import letter images and sign language demonstrations
// A letter assets
import aLetterSign from '../../../../assests/A/A.heif';
import aLetterPic from '../../../../assests/A/A_pic.png';
import aIslSign from '../../../../assests/A/A-isl.webp';
import appleImage from '../../../../assests/A/apple.jpg';

// B letter assets  
import bLetterSign from '../../../../assests/B/B.heif';
import bLetterPic from '../../../../assests/B/B_pic.png';
import bathroomImage from '../../../../assests/B/bathroom.jpg';
import bathroomGif from '../../../../assests/B/Bathroom.gif';
import bookImage from '../../../../assests/B/book.jpg';
import bookGif from '../../../../assests/B/Book.gif';

// C letter assets
import cLetterSign from '../../../../assests/C/C.heif';
import cLetterPic from '../../../../assests/C/C_pic.png';
import congratulationsImage from '../../../../assests/C/Congratulation.jpg';
import congratulationsGif from '../../../../assests/C/Congratulations.gif';

// D letter assets
import dLetterSign from '../../../../assests/D/D.heif';
import dLetterPic from '../../../../assests/D/D_pic.png';
import driveImage from '../../../../assests/D/Drive.jpg';
import driveGif from '../../../../assests/D/Drive.gif';

// E letter assets
import eLetterSign from '../../../../assests/E/E.heif';
import eLetterPic from '../../../../assests/E/E_pic.png';
import eraserImage from '../../../../assests/E/Eraser.jpg';
import eraserGif from '../../../../assests/E/Eraser.gif';

// F letter assets
import fLetterSign from '../../../../assests/F/F.heif';
import fLetterPic from '../../../../assests/F/F_pic.png';

// G letter assets
import gLetterSign from '../../../../assests/G/G.heif';
import gLetterPic from '../../../../assests/G/G_pic.png';
import goodMorningGif from '../../../../assests/G/Good morning.gif';

// H letter assets
import hLetterSign from '../../../../assests/H/H.heif';
import hLetterPic from '../../../../assests/H/H_pic.png';
import houseImage from '../../../../assests/H/House.jpg';
import houseGif from '../../../../assests/H/House.gif';
import howAreYouGif from '../../../../assests/H/How are you.gif';
import howGif from '../../../../assests/H/How.gif';
import myNameGif from '../../../../assests/H/My name.gif';

// I letter assets
import iLetterSign from '../../../../assests/I/I.heif';
import iLetterPic from '../../../../assests/I/I_pic.png';

// N letter assets
import nLetterSign from '../../../../assests/N/N.jpg';
import nLetterPic from '../../../../assests/N/N_pic.png';
import niceToMeetYouGif from '../../../../assests/N/Nice to meet you.gif';

// P letter assets
import pLetterSign from '../../../../assests/P/P.heif';
import pLetterPic from '../../../../assests/P/P_pic.png';
import pencilImage from '../../../../assests/P/Pencil.jpg';
import pencilGif from '../../../../assests/P/Pencil.gif';
import phoneImage from '../../../../assests/P/Phone.jpg';
import phoneGif from '../../../../assests/P/Phone.gif';
import pictureGif from '../../../../assests/P/Picture.gif';
import pleaseGif from '../../../../assests/P/Please.gif';

// S letter assets
import sLetterSign from '../../../../assests/S/S.jpg';
import sLetterPic from '../../../../assests/S/S_pic.png';
import sorryGif from '../../../../assests/S/Sorry.gif';

// T letter assets
import tLetterSign from '../../../../assests/T/T.jpg';
import tLetterPic from '../../../../assests/T/T_pic.png';
import takeCareGif from '../../../../assests/T/Take care.gif';
import thankYouGif from '../../../../assests/T/Thank you.gif';

// W letter assets
import wLetterSign from '../../../../assests/W/W.jpg';
import wLetterPic from '../../../../assests/W/W_pic.png';
import whatGif from '../../../../assests/W/What.gif';
import whenGif from '../../../../assests/W/When.gif';
import whereGif from '../../../../assests/W/Where.gif';
import whichGif from '../../../../assests/W/Which.gif';
import whoGif from '../../../../assests/W/Who.gif';
import whyGif from '../../../../assests/W/Why.gif';

/**
 * Complete dictionary data mapped from available assets
 */
export const getDictionaryData = () => {
  return [
    // A letter and words
    {
      id: 'letter-a',
      word: 'Letter A',
      letter: 'A',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter A in American Sign Language alphabet. Make a fist with your thumb alongside your fingers.',
      imageUrl: aLetterPic,
      gifUrl: aLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'apple',
      word: 'Apple',
      letter: 'A',
      category: 'Food',
      difficulty: 'Easy',
      description: 'A delicious red fruit that grows on trees. Make the sign by twisting your finger on your cheek.',
      imageUrl: appleImage,
      gifUrl: null,
      hasGif: false,
      isBookmarked: false,
      isLearned: false
    },

    // B letter and words
    {
      id: 'letter-b',
      word: 'Letter B',
      letter: 'B',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter B in American Sign Language alphabet. Hold four fingers up with thumb tucked in.',
      imageUrl: bLetterPic,
      gifUrl: bLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'bathroom',
      word: 'Bathroom',
      letter: 'B',
      category: 'Places',
      difficulty: 'Easy',
      description: 'Make a wiping motion with your T-hand to show the restroom sign. This is a crucial sign for everyday conversations.',
      imageUrl: bathroomImage,
      gifUrl: bathroomGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'book',
      word: 'Book',
      letter: 'B',
      category: 'School',
      difficulty: 'Easy',
      description: 'Open both hands like a book to show reading time. A great sign for classroom routines and study sessions.',
      imageUrl: bookImage,
      gifUrl: bookGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: true
    },

    // C letter and words
    {
      id: 'letter-c',
      word: 'Letter C',
      letter: 'C',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter C in American Sign Language alphabet. Curve your hand like the shape of the letter C.',
      imageUrl: cLetterPic,
      gifUrl: cLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'congratulations',
      word: 'Congratulations',
      letter: 'C',
      category: 'Celebrations',
      difficulty: 'Medium',
      description: 'Rotate your dominant hand to applaud someone\'s success. Perfect for acknowledging goals and milestones.',
      imageUrl: congratulationsImage,
      gifUrl: congratulationsGif,
      hasGif: true,
      isBookmarked: true,
      isLearned: false
    },

    // D letter and words
    {
      id: 'letter-d',
      word: 'Letter D',
      letter: 'D',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter D in American Sign Language alphabet. Point your index finger up with other fingers curved.',
      imageUrl: dLetterPic,
      gifUrl: dLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'drive',
      word: 'Drive',
      letter: 'D',
      category: 'Transportation',
      difficulty: 'Medium',
      description: 'Pretend to hold a steering wheel to show movement. Use this sign when talking about trips or going somewhere.',
      imageUrl: driveImage,
      gifUrl: driveGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // E letter and words
    {
      id: 'letter-e',
      word: 'Letter E',
      letter: 'E',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter E in American Sign Language alphabet. Curl all fingers down with thumb touching fingertips.',
      imageUrl: eLetterPic,
      gifUrl: eLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'eraser',
      word: 'Eraser',
      letter: 'E',
      category: 'School',
      difficulty: 'Easy',
      description: 'Swipe lightly across your palm to mimic cleaning a chalkboard. Great for classroom clean-up discussions.',
      imageUrl: eraserImage,
      gifUrl: eraserGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // F letter
    {
      id: 'letter-f',
      word: 'Letter F',
      letter: 'F',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter F in American Sign Language alphabet. Touch your thumb to your index finger with other fingers extended.',
      imageUrl: fLetterPic,
      gifUrl: fLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // G letter and words
    {
      id: 'letter-g',
      word: 'Letter G',
      letter: 'G',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter G in American Sign Language alphabet. Point your index finger and thumb horizontally.',
      imageUrl: gLetterPic,
      gifUrl: gLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'good-morning',
      word: 'Good Morning',
      letter: 'G',
      category: 'Greetings',
      difficulty: 'Medium',
      description: 'A cheerful way to greet someone in the morning. Combine the signs for "good" and "morning".',
      imageUrl: gLetterPic,
      gifUrl: goodMorningGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // H letter and words
    {
      id: 'letter-h',
      word: 'Letter H',
      letter: 'H',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter H in American Sign Language alphabet. Hold your index and middle fingers together horizontally.',
      imageUrl: hLetterPic,
      gifUrl: hLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'house',
      word: 'House',
      letter: 'H',
      category: 'Places',
      difficulty: 'Easy',
      description: 'Outline a roof shape with both hands to indicate home. Useful when describing where people live.',
      imageUrl: houseImage,
      gifUrl: houseGif,
      hasGif: true,
      isBookmarked: true,
      isLearned: false
    },
    {
      id: 'how-are-you',
      word: 'How Are You',
      letter: 'H',
      category: 'Greetings',
      difficulty: 'Medium',
      description: 'A common greeting to ask about someone\'s well-being. Essential for daily conversations.',
      imageUrl: hLetterPic,
      gifUrl: howAreYouGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'how',
      word: 'How',
      letter: 'H',
      category: 'Questions',
      difficulty: 'Easy',
      description: 'An essential question word used to ask about methods or conditions.',
      imageUrl: hLetterPic,
      gifUrl: howGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'my-name',
      word: 'My Name',
      letter: 'H',
      category: 'Greetings',
      difficulty: 'Medium',
      description: 'Used when introducing yourself. Combine the signs for "my" and "name".',
      imageUrl: hLetterPic,
      gifUrl: myNameGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // I letter
    {
      id: 'letter-i',
      word: 'Letter I',
      letter: 'I',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter I in American Sign Language alphabet. Hold up your pinky finger with other fingers folded down.',
      imageUrl: iLetterPic,
      gifUrl: iLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // N letter and words
    {
      id: 'letter-n',
      word: 'Letter N',
      letter: 'N',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter N in American Sign Language alphabet. Fold your thumb over your index and middle fingers.',
      imageUrl: nLetterPic,
      gifUrl: nLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'nice-to-meet-you',
      word: 'Nice To Meet You',
      letter: 'N',
      category: 'Greetings',
      difficulty: 'Medium',
      description: 'A polite greeting when meeting someone for the first time. Shows courtesy and friendliness.',
      imageUrl: nLetterPic,
      gifUrl: niceToMeetYouGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // P letter and words
    {
      id: 'letter-p',
      word: 'Letter P',
      letter: 'P',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter P in American Sign Language alphabet. Point your middle finger down with index finger extended.',
      imageUrl: pLetterPic,
      gifUrl: pLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'pencil',
      word: 'Pencil',
      letter: 'P',
      category: 'School',
      difficulty: 'Easy',
      description: 'Pretend to write across your palm to signal pencil. A core sign for homework, notes, and drawing time.',
      imageUrl: pencilImage,
      gifUrl: pencilGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'phone',
      word: 'Phone',
      letter: 'P',
      category: 'Technology',
      difficulty: 'Easy',
      description: 'Hold a Y-hand to your cheek like a receiver to show phone. Perfect for talking about calls or checking in.',
      imageUrl: phoneImage,
      gifUrl: phoneGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: true
    },
    {
      id: 'picture',
      word: 'Picture',
      letter: 'P',
      category: 'Photography',
      difficulty: 'Easy',
      description: 'Pretend to take a photo by moving your C-hand from your eye to your other palm.',
      imageUrl: pLetterPic,
      gifUrl: pictureGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'please',
      word: 'Please',
      letter: 'P',
      category: 'Manners',
      difficulty: 'Easy',
      description: 'Rub your hand in a circular motion on your chest to show politeness and respect.',
      imageUrl: pLetterPic,
      gifUrl: pleaseGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // S letter and words
    {
      id: 'letter-s',
      word: 'Letter S',
      letter: 'S',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter S in American Sign Language alphabet. Make a fist with your thumb in front of your fingers.',
      imageUrl: sLetterPic,
      gifUrl: sLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'sorry',
      word: 'Sorry',
      letter: 'S',
      category: 'Manners',
      difficulty: 'Easy',
      description: 'Rub your fist in a circular motion on your chest to express apology and regret.',
      imageUrl: sLetterPic,
      gifUrl: sorryGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },

    // T letter and words
    {
      id: 'letter-t',
      word: 'Letter T',
      letter: 'T',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter T in American Sign Language alphabet. Tuck your thumb between your index and middle fingers.',
      imageUrl: tLetterPic,
      gifUrl: tLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'take-care',
      word: 'Take Care',
      letter: 'T',
      category: 'Greetings',
      difficulty: 'Medium',
      description: 'A caring way to say goodbye. Show concern and well wishes for someone.',
      imageUrl: tLetterPic,
      gifUrl: takeCareGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'thank-you',
      word: 'Thank You',
      letter: 'T',
      category: 'Manners',
      difficulty: 'Easy',
      description: 'Move your hand from your chin outward to express gratitude. One of the most important polite signs.',
      imageUrl: tLetterPic,
      gifUrl: thankYouGif,
      hasGif: true,
      isBookmarked: true,
      isLearned: false
    },

    // W letter and words
    {
      id: 'letter-w',
      word: 'Letter W',
      letter: 'W',
      category: 'Alphabet',
      difficulty: 'Easy',
      description: 'The letter W in American Sign Language alphabet. Hold up three fingers (index, middle, ring) together.',
      imageUrl: wLetterPic,
      gifUrl: wLetterSign,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'what',
      word: 'What',
      letter: 'W',
      category: 'Questions',
      difficulty: 'Easy',
      description: 'An essential question word. Move your index finger across your other palm to ask "what".',
      imageUrl: wLetterPic,
      gifUrl: whatGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'when',
      word: 'When',
      letter: 'W',
      category: 'Questions',
      difficulty: 'Easy',
      description: 'A question word asking about time. Circle your index finger around your other index finger.',
      imageUrl: wLetterPic,
      gifUrl: whenGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'where',
      word: 'Where',
      letter: 'W',
      category: 'Questions',
      difficulty: 'Easy',
      description: 'A question word asking about location. Shake your index finger from side to side.',
      imageUrl: wLetterPic,
      gifUrl: whereGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'which',
      word: 'Which',
      letter: 'W',
      category: 'Questions',
      difficulty: 'Medium',
      description: 'A question word for choosing between options. Alternate between two A-hands.',
      imageUrl: wLetterPic,
      gifUrl: whichGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'who',
      word: 'Who',
      letter: 'W',
      category: 'Questions',
      difficulty: 'Easy',
      description: 'A question word asking about people. Circle your index finger around your lips.',
      imageUrl: wLetterPic,
      gifUrl: whoGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'why',
      word: 'Why',
      letter: 'W',
      category: 'Questions',
      difficulty: 'Easy',
      description: 'A question word asking for reasons. Touch your forehead with middle fingers, then move hand forward.',
      imageUrl: wLetterPic,
      gifUrl: whyGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    }
  ];
};

/**
 * Get words filtered by letter
 */
export const getWordsByLetter = (letter) => {
  const allWords = getDictionaryData();
  return allWords.filter(word => word.letter === letter.toUpperCase());
};

/**
 * Get all available letters that have words
 */
export const getAvailableLetters = () => {
  const allWords = getDictionaryData();
  const letters = [...new Set(allWords.map(word => word.letter))];
  return letters.sort();
};