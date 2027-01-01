(function (global) {
  'use strict';

  var LIMITS = {
    MIN_WEIGHT_KG: 1,
    MAX_WEIGHT_KG: 500,
    MIN_HEIGHT_CM: 30,
    MAX_HEIGHT_CM: 300,
    MIN_WEIGHT_LBS: 2,
    MAX_WEIGHT_LBS: 1100,
    MIN_HEIGHT_FT: 1,
    MAX_HEIGHT_FT: 9,
    MIN_AGE: 2,
    MAX_AGE: 120,
    SCALE_MIN_BMI: 10,
    SCALE_MAX_BMI: 40
  };

  var CATEGORIES = [
    {
      id: 'underweight',
      label: 'Underweight',
      rangeLabel: 'Below 18.5',
      min: 0,
      max: 18.5,
      colorToken: 'underweight',
      explanation:
        'Your BMI falls below 18.5 (underweight). Focus on steady, nutrient-dense calorie intake and strength-building habits, and consult a clinician if weight loss was unintentional.'
    },
    {
      id: 'normal',
      label: 'Normal weight',
      rangeLabel: '18.5 – 24.9',
      min: 18.5,
      max: 25,
      colorToken: 'normal',
      explanation:
        'Your BMI is within the healthy range (18.5 to 24.9). Keep up balanced whole-food nutrition, hydration, and regular physical activity to maintain your health.'
    },
    {
      id: 'overweight',
      label: 'Overweight',
      rangeLabel: '25.0 – 29.9',
      min: 25,
      max: 30,
      colorToken: 'overweight',
      explanation:
        'Your BMI falls between 25.0 and 29.9 (overweight). Gradual portion adjustments, higher fiber/protein meals, and consistent daily movement support healthy weight reduction.'
    },
    {
      id: 'obesity',
      label: 'Obesity',
      rangeLabel: '30.0 and above',
      min: 30,
      max: Infinity,
      colorToken: 'obesity',
      explanation:
        'Your BMI is 30.0 or higher (obesity). A structured, sustainable nutrition plan paired with low-impact daily activity and medical guidance helps reduce long-term health risks.'
    }
  ];

  var DETAILED_CLASSES = [
    { id: 'severe-thinness', categoryId: 'underweight', label: 'Severe Thinness', bmiRange: '< 16', primeRange: '< 0.64', min: 0, max: 16 },
    { id: 'moderate-thinness', categoryId: 'underweight', label: 'Moderate Thinness', bmiRange: '16 – 17', primeRange: '0.64 – 0.68', min: 16, max: 17 },
    { id: 'mild-thinness', categoryId: 'underweight', label: 'Mild Thinness', bmiRange: '17 – 18.5', primeRange: '0.68 – 0.74', min: 17, max: 18.5 },
    { id: 'normal', categoryId: 'normal', label: 'Normal', bmiRange: '18.5 – 25', primeRange: '0.74 – 1.00', min: 18.5, max: 25 },
    { id: 'overweight', categoryId: 'overweight', label: 'Overweight', bmiRange: '25 – 30', primeRange: '1.00 – 1.20', min: 25, max: 30 },
    { id: 'obese-1', categoryId: 'obesity', label: 'Obese Class I', bmiRange: '30 – 35', primeRange: '1.20 – 1.40', min: 30, max: 35 },
    { id: 'obese-2', categoryId: 'obesity', label: 'Obese Class II', bmiRange: '35 – 40', primeRange: '1.40 – 1.60', min: 35, max: 40 },
    { id: 'obese-3', categoryId: 'obesity', label: 'Obese Class III', bmiRange: '> 40', primeRange: '> 1.60', min: 40, max: Infinity }
  ];

  var DIET_PLANS = {
    underweight: {
      title: 'Healthy Weight-Gain & Nourishment Plan',
      calorieStrategy: 'Aim for a gentle +300 to +500 kcal daily surplus using nutrient-dense whole foods.',
      macros: 'Balanced carbs (45–50%), lean & plant proteins (20–25%), healthy fats (30%).',
      meals: [
        'Breakfast: Oats cooked in milk with banana, peanut butter, chia seeds, and eggs or paneer.',
        'Lunch & Dinner: Whole grains (brown rice, whole-wheat roti) paired with dal, chicken/fish or tofu, and olive oil/ghee.',
        'Smart Snacks: Mixed nuts, Greek yogurt with honey, dates, avocado toast, or homemade fruit smoothies.'
      ],
      habits: [
        'Eat 5–6 smaller meals if you feel full quickly; avoid filling up on water right before meals.',
        'Include 2–3 strength-training sessions weekly so weight gained supports lean muscle.'
      ]
    },
    normal: {
      title: 'Balanced Maintenance & Vitality Plan',
      calorieStrategy: 'Maintain energy balance matching your daily activity level.',
      macros: 'Complex carbs (45%), quality protein (20–25%), healthy fats (25–30%), high fiber.',
      meals: [
        'Breakfast: Whole-grain toast or idli/oats with eggs, Greek yogurt, or sprouts plus fresh fruit.',
        'Lunch & Dinner: Follow the plate method — 1/2 colorful vegetables, 1/4 lean protein, 1/4 whole grains.',
        'Smart Snacks: Handful of almonds/walnuts, roasted chickpeas, seasonal fruit, or buttermilk.'
      ],
      habits: [
        'Target 150+ minutes of moderate activity per week and 7–8 hours of sleep.',
        'Stay hydrated (2–2.5 L water/day) and keep added sugars and ultra-processed foods minimal.'
      ]
    },
    overweight: {
      title: 'Sustainable Fat-Loss & Satiety Plan',
      calorieStrategy: 'Create a moderate 300–500 kcal daily deficit without crash dieting.',
      macros: 'Higher protein (25–30%) and fiber to stay full, moderate complex carbs, healthy fats.',
      meals: [
        'Breakfast: High-protein start — vegetable omelet, besan chilla, or unsweetened Greek yogurt with berries.',
        'Lunch & Dinner: Double portion of non-starchy greens/salad before carbs; lean protein (lentils, fish, chicken breast, tofu).',
        'Smart Snacks: Cucumber/carrot sticks with hummus, boiled egg, green tea, or 1 whole fruit instead of juice.'
      ],
      habits: [
        'Walk 7,500–10,000 steps daily plus 2 days of resistance exercise to preserve muscle.',
        'Swap sugary beverages, deep-fried snacks, and refined flour for whole, minimally processed foods.'
      ]
    },
    obesity: {
      title: 'Structured Metabolic & Weight-Care Plan',
      calorieStrategy: 'Work toward a steady 500 kcal deficit (0.5 kg/week) alongside regular medical check-ins.',
      macros: 'Protein-first meals (25–30%), high-fiber low-glycemic carbs, controlled healthy fats.',
      meals: [
        'Breakfast: Boiled eggs or moong dal chilla with sautéed greens and unsweetened tea/coffee.',
        'Lunch & Dinner: Clear soup or salad starter, measured whole-grain portion, steamed/roasted vegetables, and lean protein.',
        'Smart Snacks: Sprouts chaat, roasted makhana, apple slices, or low-fat curd.'
      ],
      habits: [
        'Start with joint-friendly movement (brisk walking, swimming, cycling) for 20–30 mins/day and build gradually.',
        'Read nutrition labels, avoid liquid calories, and consult a registered dietitian for individualized guidance.'
      ]
    }
  };

  var SAMPLES = [
    { label: 'Underweight', weightKg: 48, heightCm: 172, age: 22, gender: 'female' },
    { label: 'Normal', weightKg: 68, heightCm: 175, age: 25, gender: 'male' },
    { label: 'Overweight', weightKg: 84, heightCm: 174, age: 34, gender: 'male' },
    { label: 'Obesity', weightKg: 102, heightCm: 170, age: 40, gender: 'female' }
  ];

  function lbsToKg(lbs) {
    return lbs * 0.45359237;
  }

  function kgToLbs(kg) {
    return kg / 0.45359237;
  }

  function feetInchesToCm(feet, inches) {
    return (feet * 12 + inches) * 2.54;
  }

  function validateAge(rawAge) {
    if (rawAge === undefined || rawAge === null || String(rawAge).trim() === '') {
      return { valid: true, age: null, error: '' };
    }
    var age = Number(String(rawAge).trim());
    if (!Number.isFinite(age) || age < LIMITS.MIN_AGE || age > LIMITS.MAX_AGE) {
      return {
        valid: false,
        age: null,
        error: 'Age must be between ' + LIMITS.MIN_AGE + ' and ' + LIMITS.MAX_AGE + ' years.'
      };
    }
    return { valid: true, age: Math.round(age), error: '' };
  }

  function validateInputs(rawWeight, rawHeight) {
    var errors = { weight: '', height: '' };

    var weightStr = rawWeight === null || rawWeight === undefined ? '' : String(rawWeight).trim();
    var heightStr = rawHeight === null || rawHeight === undefined ? '' : String(rawHeight).trim();

    var weight = Number(weightStr);
    var height = Number(heightStr);

    if (weightStr === '') {
      errors.weight = 'Please enter your weight in kilograms.';
    } else if (!Number.isFinite(weight)) {
      errors.weight = 'Weight must be a valid number.';
    } else if (weight <= 0) {
      errors.weight = 'Weight must be greater than 0 kg.';
    } else if (weight < LIMITS.MIN_WEIGHT_KG || weight > LIMITS.MAX_WEIGHT_KG) {
      errors.weight =
        'Enter a realistic weight between ' + LIMITS.MIN_WEIGHT_KG + ' and ' + LIMITS.MAX_WEIGHT_KG + ' kg.';
    }

    if (heightStr === '') {
      errors.height = 'Please enter your height in centimetres.';
    } else if (!Number.isFinite(height)) {
      errors.height = 'Height must be a valid number.';
    } else if (height === 0) {
      errors.height = 'Height cannot be zero (division by zero is not allowed).';
    } else if (height < 0) {
      errors.height = 'Height cannot be negative.';
    } else if (height < LIMITS.MIN_HEIGHT_CM || height > LIMITS.MAX_HEIGHT_CM) {
      errors.height =
        'Enter a realistic height between ' + LIMITS.MIN_HEIGHT_CM + ' and ' + LIMITS.MAX_HEIGHT_CM + ' cm.';
    }

    var isValid = !errors.weight && !errors.height;

    return {
      isValid: isValid,
      errors: errors,
      weightKg: isValid ? weight : null,
      heightCm: isValid ? height : null
    };
  }

  function validateUSInputs(rawWeightLbs, rawFeet, rawInches) {
    var errors = { weight: '', height: '' };
    var wStr = rawWeightLbs === null || rawWeightLbs === undefined ? '' : String(rawWeightLbs).trim();
    var fStr = rawFeet === null || rawFeet === undefined ? '' : String(rawFeet).trim();
    var iStr = rawInches === null || rawInches === undefined || String(rawInches).trim() === '' ? '0' : String(rawInches).trim();

    var weightLbs = Number(wStr);
    var feet = Number(fStr);
    var inches = Number(iStr);

    if (wStr === '') {
      errors.weight = 'Please enter your weight in pounds (lbs).';
    } else if (!Number.isFinite(weightLbs) || weightLbs <= 0) {
      errors.weight = 'Weight must be greater than 0 lbs.';
    } else if (weightLbs < LIMITS.MIN_WEIGHT_LBS || weightLbs > LIMITS.MAX_WEIGHT_LBS) {
      errors.weight = 'Enter a weight between ' + LIMITS.MIN_WEIGHT_LBS + ' and ' + LIMITS.MAX_WEIGHT_LBS + ' lbs.';
    }

    if (fStr === '') {
      errors.height = 'Please enter height in feet and inches.';
    } else if (!Number.isFinite(feet) || !Number.isFinite(inches)) {
      errors.height = 'Height feet and inches must be valid numbers.';
    } else if (feet === 0 && inches === 0) {
      errors.height = 'Height cannot be zero (division by zero is not allowed).';
    } else if (feet < 0 || inches < 0) {
      errors.height = 'Height values cannot be negative.';
    } else if (inches >= 12) {
      errors.height = 'Inches must be less than 12.';
    } else if (feet < LIMITS.MIN_HEIGHT_FT || feet > LIMITS.MAX_HEIGHT_FT) {
      errors.height = 'Enter feet between ' + LIMITS.MIN_HEIGHT_FT + ' and ' + LIMITS.MAX_HEIGHT_FT + '.';
    }

    var isValid = !errors.weight && !errors.height;
    return {
      isValid: isValid,
      errors: errors,
      weightKg: isValid ? lbsToKg(weightLbs) : null,
      heightCm: isValid ? feetInchesToCm(feet, inches) : null,
      weightLbs: isValid ? weightLbs : null,
      feet: isValid ? feet : null,
      inches: isValid ? inches : null
    };
  }

  function getBMICategory(bmiValue) {
    for (var i = 0; i < CATEGORIES.length; i += 1) {
      var cat = CATEGORIES[i];
      if (bmiValue >= cat.min && bmiValue < cat.max) {
        return cat;
      }
    }
    return CATEGORIES[CATEGORIES.length - 1];
  }

  function getDetailedClass(bmiValue) {
    for (var i = 0; i < DETAILED_CLASSES.length; i += 1) {
      var item = DETAILED_CLASSES[i];
      if (bmiValue >= item.min && bmiValue < item.max) {
        return item;
      }
    }
    return DETAILED_CLASSES[DETAILED_CLASSES.length - 1];
  }

  function getScalePositionPercent(bmiValue) {
    var clamped = Math.min(Math.max(bmiValue, LIMITS.SCALE_MIN_BMI), LIMITS.SCALE_MAX_BMI);
    var percent = ((clamped - LIMITS.SCALE_MIN_BMI) / (LIMITS.SCALE_MAX_BMI - LIMITS.SCALE_MIN_BMI)) * 100;
    return Number(percent.toFixed(2));
  }

  function getHealthyWeightRange(heightMeters) {
    var minKg = 18.5 * heightMeters * heightMeters;
    var maxKg = 25 * heightMeters * heightMeters;
    return {
      minKg: Number(minKg.toFixed(1)),
      maxKg: Number(maxKg.toFixed(1)),
      minLbs: Number(kgToLbs(minKg).toFixed(1)),
      maxLbs: Number(kgToLbs(maxKg).toFixed(1))
    };
  }

  function buildResult(weightKg, heightCm, options) {
    var opts = options || {};
    var heightMeters = heightCm / 100;

    if (heightMeters <= 0) {
      return {
        ok: false,
        errors: { weight: '', height: 'Height must be greater than 0.' }
      };
    }

    var rawBmi = weightKg / (heightMeters * heightMeters);
    var bmi = Number(rawBmi.toFixed(2));
    var category = getBMICategory(bmi);
    var detailedClass = getDetailedClass(bmi);
    var bmiPrime = Number((rawBmi / 25).toFixed(2));
    var ponderalIndex = Number((weightKg / Math.pow(heightMeters, 3)).toFixed(1));
    var healthyRange = getHealthyWeightRange(heightMeters);
    var dietPlan = DIET_PLANS[category.id];

    return {
      ok: true,
      unitSystem: opts.unitSystem || 'metric',
      age: opts.age || null,
      gender: opts.gender || 'male',
      weightKg: Number(weightKg.toFixed(1)),
      weightLbs: Number(kgToLbs(weightKg).toFixed(1)),
      heightCm: Number(heightCm.toFixed(1)),
      heightMeters: Number(heightMeters.toFixed(2)),
      feet: opts.feet || null,
      inches: opts.inches !== undefined ? opts.inches : null,
      bmi: bmi,
      bmiFormatted: bmi.toFixed(2),
      bmiPrime: bmiPrime,
      bmiPrimeFormatted: bmiPrime.toFixed(2),
      ponderalIndex: ponderalIndex,
      ponderalIndexFormatted: ponderalIndex.toFixed(1),
      category: category,
      detailedClass: detailedClass,
      scalePercent: getScalePositionPercent(bmi),
      healthyRange: healthyRange,
      dietPlan: dietPlan
    };
  }

  function calculateBMI(rawWeight, rawHeight) {
    var validation = validateInputs(rawWeight, rawHeight);
    if (!validation.isValid) {
      return {
        ok: false,
        errors: validation.errors
      };
    }
    return buildResult(validation.weightKg, validation.heightCm, { unitSystem: 'metric' });
  }

  function calculateFullBMI(params) {
    var p = params || {};
    var unitSystem = p.unitSystem === 'us' ? 'us' : 'metric';
    var ageCheck = validateAge(p.age);

    if (unitSystem === 'us') {
      var usVal = validateUSInputs(p.weightLbs, p.feet, p.inches);
      if (!usVal.isValid || !ageCheck.valid) {
        return {
          ok: false,
          errors: {
            weight: usVal.errors.weight,
            height: usVal.errors.height,
            age: ageCheck.error
          }
        };
      }
      return buildResult(usVal.weightKg, usVal.heightCm, {
        unitSystem: 'us',
        age: ageCheck.age,
        gender: p.gender,
        feet: usVal.feet,
        inches: usVal.inches
      });
    }

    var metricVal = validateInputs(p.weightKg, p.heightCm);
    if (!metricVal.isValid || !ageCheck.valid) {
      return {
        ok: false,
        errors: {
          weight: metricVal.errors.weight,
          height: metricVal.errors.height,
          age: ageCheck.error
        }
      };
    }
    return buildResult(metricVal.weightKg, metricVal.heightCm, {
      unitSystem: 'metric',
      age: ageCheck.age,
      gender: p.gender
    });
  }

  var api = {
    LIMITS: LIMITS,
    CATEGORIES: CATEGORIES,
    DETAILED_CLASSES: DETAILED_CLASSES,
    DIET_PLANS: DIET_PLANS,
    SAMPLES: SAMPLES,
    lbsToKg: lbsToKg,
    kgToLbs: kgToLbs,
    feetInchesToCm: feetInchesToCm,
    validateAge: validateAge,
    validateInputs: validateInputs,
    validateUSInputs: validateUSInputs,
    getBMICategory: getBMICategory,
    getDetailedClass: getDetailedClass,
    getScalePositionPercent: getScalePositionPercent,
    getHealthyWeightRange: getHealthyWeightRange,
    calculateBMI: calculateBMI,
    calculateFullBMI: calculateFullBMI
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.BMICalculator = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
