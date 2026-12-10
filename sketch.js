// Rabbit Dice in 3D
// Built on the P5 A-Frame "10_3DModels" example from class (AFrameP5 v2.3).
// The dice is a real object I designed and 3D printed: 25 mm, white with red rabbits.
// The number of rabbits on each face is the number on the dice. Press SPACE to roll it.

let world;
let dice;

// rolling: where the dice is going, and how many frames are left
let rolling = false;
let rollFrames = 0;
let fromX, fromY, fromZ, toX, toY, toZ;

// Arrow keys are only for turning the dice. A-Frame's camera also listens to
// them, so I catch them first and do not pass them on. W A S D move the camera.
let arrows = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false };
window.addEventListener('keydown', function (e) {
    if (e.code in arrows) {
        arrows[e.code] = true;
        e.preventDefault();
        e.stopImmediatePropagation();
    }
    if (e.code === 'Space') {
        e.preventDefault();
        roll();
    }
}, true);
window.addEventListener('keyup', function (e) {
    if (e.code in arrows) {
        arrows[e.code] = false;
        e.preventDefault();
        e.stopImmediatePropagation();
    }
}, true);
window.addEventListener('blur', function () {
    for (let k in arrows) arrows[k] = false;
});

function setup() {
    noCanvas();
    world = new AFrameP5.World('VRScene');
    world.setBackground(232, 237, 244);

    let floor = new AFrameP5.Plane({
        x: 0, y: 0, z: 0,
        width: 40, height: 40,
        rotationX: -90,
        red: 210, green: 218, blue: 232
    });
    world.add(floor);

    // the dice is 2.5 cm in real life, so I make it 60 times bigger here
    dice = new AFrameP5.GLTF({
        asset: 'dice',
        x: 0, y: 1, z: 2.5,
        rotationX: 20, rotationY: 35,
        scaleX: 60, scaleY: 60, scaleZ: 60
    });
    world.add(dice);

    let cam = document.querySelector('[wasd-controls]');
    if (cam) {
        cam.setAttribute('wasd-controls', 'acceleration', 20);
    }
}

// start a roll: tumble a few times and land flat on a random face
function roll() {
    if (rolling) return;
    fromX = dice.getRotationX();
    fromY = dice.getRotationY();
    fromZ = dice.getRotationZ();
    // land on a multiple of 90 degrees, after 2 or 3 full turns
    toX = Math.round(fromX / 90) * 90 + (2 + floor(random(2))) * 360 + floor(random(4)) * 90;
    toY = Math.round(fromY / 90) * 90 + floor(random(4)) * 90 + 360;
    toZ = Math.round(fromZ / 90) * 90 + floor(random(4)) * 90;
    rollFrames = 60;
    rolling = true;
}

function draw() {
    if (rolling) {
        // ease out: fast at first, slow at the end
        let t = 1 - rollFrames / 60;
        let e = 1 - pow(1 - t, 3);
        dice.setRotation(lerp(fromX, toX, e), lerp(fromY, toY, e), lerp(fromZ, toZ, e));
        // a small hop while it rolls
        dice.setY(1 + sin(t * PI) * 0.6);
        rollFrames--;
        if (rollFrames < 0) {
            rolling = false;
            dice.setRotation(toX % 360, toY % 360, toZ % 360);
            dice.setY(1);
        }
        return;
    }

    // arrow keys turn the dice (the camera does not move with them)
    if (arrows.ArrowLeft) dice.spinY(-1.5);
    if (arrows.ArrowRight) dice.spinY(1.5);
    if (arrows.ArrowUp) dice.spinX(-1.5);
    if (arrows.ArrowDown) dice.spinX(1.5);
}

// mouse wheel moves you closer or farther away
function mouseWheel(event) {
    if (event.delta > 0) {
        world.moveUserBackward(0.2);
    } else {
        world.moveUserForward(0.2);
    }
    return false;
}
