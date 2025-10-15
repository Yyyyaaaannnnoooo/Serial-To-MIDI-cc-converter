# Serial to MIDI cc converter

Tiny web based system to take sensor data from serial connection over USB and convert it to MIDI cc messagges to control various parameters of synths.

The system works only if messages are propertly encoded on the micro controller side.

```c
void loop() {
  dist = map(hcsr04.distanceInMillimeters(), min_range, max_range, 0, 127); // most important thing is to convert the sensor readings into 0-127 range!!!
  Serial.print("d:"); // this is where the serial message gets an identifier. before the ":" you can place any name
  Serial.println(dist); // very important it needs to be Serial.println() as it adds a "\n" character at the end of the line and this used to convert it to midi later
  delay(7);
}
```



# TODO
1. MidiConnector.js line 132 solve possible future bug
2. all code needs refactoring 
3. midi connector should only be used to start midi connection
4. build better ui
5. add signal converter that maps serial values into MIDI range.