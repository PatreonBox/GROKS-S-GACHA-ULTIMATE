// The server grants the full turn after the shared reveal and pass to the first seat.
export const mixMs=3400;
export const passMs=1100;
export const revealDelay=cycle=>cycle>1?passMs:0;
