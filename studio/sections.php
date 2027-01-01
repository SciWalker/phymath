<?php
// Clean addresses for the sections that used to live at /?page=<id>.
// Each one has a small wrapper file in the site root, e.g. learn.php serves /learn.
return [
    'home' => [
        'url' => '/',
        'description' => 'Learn physics and mathematics with interactive simulations, step-by-step explanations, quizzes and A-Level past papers.',
    ],
    'learn' => [
        'url' => '/learn',
        'description' => 'Browse PhyMath’s physics and mathematics lessons, articles, derivations, lecture notes and applications.',
    ],
    'labs' => [
        'url' => '/labs',
        'description' => 'Interactive physics and maths simulations: the Hopf fibration, momentum and collisions, orbital gravity and gas molecules.',
    ],
    'papers' => [
        'url' => '/past-papers',
        'description' => 'Find Cambridge International AS & A Level Physics (9702) and Mathematics (9709) past papers and mark schemes by year, session and paper.',
    ],
    'lesson' => [
        'url' => '/momentum-explained',
        'description' => 'Why does total momentum stay the same in a collision? A short lesson using impulse and Newton’s third law, with a worked example.',
    ],
    'hopf' => [
        'url' => '/hopf-fibration',
        'description' => 'Rotate linked circles and nested tori in an interactive Hopf fibration explorer, with a guide to the maths and its link to qubits.',
    ],
    'momentum' => [
        'url' => '/conservation-of-momentum',
        'description' => 'Simulate collisions, a spinning ice skater and a satellite reaction wheel to see linear and angular momentum being conserved.',
    ],
    'gravity' => [
        'url' => '/orbital-gravity',
        'description' => 'Choose a launch speed and see whether a satellite falls back, stays in orbit or escapes in this orbital gravity simulation.',
    ],
    'gas' => [
        'url' => '/gas-molecules',
        'description' => 'Change the temperature, volume and number of particles in a neon gas simulation and see how speed and pressure respond.',
    ],
];
