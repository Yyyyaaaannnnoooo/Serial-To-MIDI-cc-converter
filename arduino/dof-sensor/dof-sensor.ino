#include <hcsr04.h>

#define TRIG_PIN 12
#define ECHO_PIN 13

int min_range = 0, max_range = 500;
int dist = 0;

HCSR04 hcsr04(TRIG_PIN, ECHO_PIN, min_range, max_range);

void setup() {
  Serial.begin(9600);

  // Serial.println(hcsr04._minRange);
}

void loop() {
  dist = map(hcsr04.distanceInMillimeters(), min_range, max_range, 0, 127);
  Serial.print("d:");
  Serial.println(dist);
  delay(7);
}