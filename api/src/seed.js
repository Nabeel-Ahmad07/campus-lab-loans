// Demo data written on first start.
const USERS = [
  { id: 1, role: 'admin', name: 'admin1', fullName: 'Lab Admin', password: 'pass1234' },
  { id: 2, role: 'staff', name: 'staff1', fullName: 'Lab Staff', password: 'pass1234' },
  { id: 3, role: 'student', name: 'student1', fullName: 'Student One', password: 'pass1234' },
  { id: 4, role: 'student', name: 'student2', fullName: 'Student Two', password: 'pass1234' },
];

const e = (name, category, kind, quantity, location, description) => ({ name, category, kind, quantity, location, description });
const EQUIPMENT = [
  e('Digital oscilloscope', 'Measurement', 'oscilloscope', 4, 'Electronics Lab, bench 2', 'Two-channel, 100 MHz bench scope with a pair of 10x probes. Use it to see a signal over time, check a PWM output or find noise on a supply rail.'),
  e('Digital multimeter', 'Measurement', 'multimeter', 12, 'Electronics Lab, drawer 4', 'Reads voltage, current, resistance and continuity. Comes with test leads and a spare fuse. Start here when a circuit does nothing.'),
  e('Soldering station', 'Prototyping', 'soldering', 6, 'Electronics Lab, bench 5', 'Temperature-controlled iron with stand, brass sponge and two tips. Use only at a ventilated bench and let it cool before returning it.'),
  e('Arduino Uno kit', 'Prototyping', 'arduino', 15, 'Embedded Lab, shelf A', 'Uno board, USB cable, sensors, LEDs, resistors and jumper wires in one box. Count the parts against the lid list before you leave.'),
  e('Raspberry Pi 5', 'Computing', 'raspberry', 8, 'Embedded Lab, shelf B', '8 GB board with case, power supply and a 64 GB card. The card is wiped after every return, so copy your work off first.'),
  e('Breadboard set', 'Prototyping', 'breadboard', 20, 'Electronics Lab, drawer 1', 'Full-size 830-point breadboard with a pack of jumper wires. Good for trying a circuit before you solder it.'),
  e('Mechanical keyboard', 'Computing', 'keyboard', 5, 'Software Lab 1, cupboard', 'Wired USB keyboard for lab machines or your own laptop. US layout.'),
  e('Optical mouse', 'Computing', 'mouse', 10, 'Software Lab 1, cupboard', 'Three-button wired mouse. Works without drivers on Windows, Linux and macOS.'),
  e('Laptop for loan', 'Computing', 'laptop', 6, 'Software Lab 1, desk', '16 GB machine with VS Code, Node, Python and Docker already installed. Sign out of your accounts before you return it.'),
  e('VR headset', 'Media', 'headset', 3, 'HCI Lab, locker 1', 'Standalone headset with two controllers. Clean the face pad before and after use, and keep the lenses out of direct sunlight.'),
  e('DSLR camera', 'Media', 'camera', 4, 'Media Room, locker 3', '24-megapixel body with an 18-55 mm lens, battery and charger. Bring your own SD card.'),
  e('Camera tripod', 'Media', 'tripod', 7, 'Media Room, corner rack', 'Aluminium tripod that extends to 1.6 m with a quick-release plate. Fits the DSLR and most webcams.'),
  e('Portable projector', 'Media', 'projector', 3, 'Department office', 'Full HD projector with HDMI and USB-C. Useful for a project demo in a room with no screen.'),
  e('USB microphone', 'Media', 'microphone', 5, 'Media Room, locker 2', 'Plug-in condenser microphone with a desk stand, for recording a demo video or a user interview.'),
  e('Wi-Fi router', 'Networking', 'router', 9, 'Networks Lab, rack 1', 'Dual-band router reset to factory settings. Use it for an isolated test network, not on the campus network.'),
  e('Network cable tester', 'Networking', 'tester', 6, 'Networks Lab, drawer 2', 'Checks each wire pair in an RJ45 cable and shows breaks and crossed pairs. Two parts, so return both.'),
  e('3D printer', 'Prototyping', 'printer', 2, 'Maker Space', 'Desktop printer with a 220 mm bed and one spool of PLA. Tell staff your print time when you collect it.'),
  e('Logic analyser', 'Measurement', 'analyser', 3, 'Embedded Lab, drawer 3', 'Eight-channel USB analyser with clip leads. Use it to decode I2C, SPI and UART traffic on your board.'),
];

// start / due / returned are days from the day the database is created.
const LOANS = [
  { user: 3, equip: 5, quantity: 1, purpose: 'Home server for the web project', status: 'completed', start: -20, due: -10, returned: -11 },
  { user: 4, equip: 1, quantity: 3, purpose: 'Signals lab group work', status: 'confirmed', start: -3, due: 5 },
  { user: 4, equip: 10, quantity: 2, purpose: 'HCI usability study', status: 'confirmed', start: -2, due: 4 },
  { user: 3, equip: 2, quantity: 1, purpose: 'Checking a power supply', status: 'confirmed', start: -1, due: 6 },
  { user: 4, equip: 17, quantity: 2, purpose: 'Printing a robot chassis', status: 'confirmed', start: -1, due: 3 },
  { user: 4, equip: 13, quantity: 1, purpose: 'Final year project demo', status: 'pending', start: 0, due: 2 },
];

module.exports = { USERS, EQUIPMENT, LOANS };
