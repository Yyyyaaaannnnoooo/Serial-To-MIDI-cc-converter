class MIDIConnector {
  constructor() {
    this.statusElement = document.getElementById('status');
    this.requestButton = document.getElementById('requestButton');
    this.midiInfo = document.getElementById('midiInfo');
    this.devicesList = document.getElementById('devicesList');
    this.midiMessages = document.getElementById('midiMessages');
    this.inputSelect = document.getElementById('inputSelect');
    this.outputSelect = document.getElementById('outputSelect');
    this.sendMidiButton = document.getElementById('sendMidiButton');
    this.noteInput = document.getElementById('noteInput');
    this.velocityInput = document.getElementById('velocityInput');
    this.channelInput = document.getElementById('channelInput');

    this.serial_ui = document.querySelector(".serial")




    // Add event listeners for example buttons
    // document.getElementById('ccExample1').addEventListener('click', () => sendControlChange(1, 127));
    // document.getElementById('ccExample2').addEventListener('click', () => sendControlChange(7, 100));
    // document.getElementById('programExample').addEventListener('click', () => sendProgramChange(1));


    this.midiAccess = null;
    this.selectedInput = null;
    this.selectedOutput = null;
  }

  init() {
    // Check if Web MIDI API is available
    if (!navigator.requestMIDIAccess) {
      this.statusElement.textContent = "Web MIDI API is not supported in this browser";
      this.requestButton.disabled = true;
    }

    this.requestButton.addEventListener('click', () => {
      this.requestButton.disabled = true;
      this.statusElement.textContent = "Requesting MIDI access...";

      navigator.requestMIDIAccess()
        .then((access) => {
          console.log(access);
          this.midiAccess = access;
          this.statusElement.textContent = "MIDI access granted!";
          this.statusElement.className = "status connected";
          this.midiInfo.style.display = "block";

          // List connected devices and setup dropdowns
          this.updateDevicesList();
          console.log("go to update");
          this.setupMidiOutputs();

          // Listen for device changes
          this.midiAccess.onstatechange = (e) => {
            this.updateDevicesList();
            this.setupMidiOutputs(); // Re-setup inputs when devices change
          };
        })
        .catch((error) => {
          this.statusElement.textContent = "Failed to get MIDI access: " + error;
          this.statusElement.className = "status disconnected";
          this.requestButton.disabled = false;
        });
    });
  }

  updateDevicesList() {
    console.log("updat elist");
    this.devicesList.innerHTML = '';

    const inputs = this.midiAccess.inputs.values();
    for (let input = inputs.next(); input && !input.done; input = inputs.next()) {
      const device = input.value;
      const li = document.createElement('li');
      li.textContent = `INPUT: ${device.name} (${device.manufacturer || 'Unknown'})`;
      this.devicesList.appendChild(li);
    }

    const outputs = this.midiAccess.outputs.values();
    for (let output = outputs.next(); output && !output.done; output = outputs.next()) {
      const device = output.value;
      const li = document.createElement('li');
      li.textContent = `OUTPUT: ${device.name} (${device.manufacturer || 'Unknown'})`;
      this.devicesList.appendChild(li);
    }

    if (devicesList.children.length === 0) {
      const li = document.createElement('li');
      li.textContent = "No MIDI devices found";
      this.devicesList.appendChild(li);
    }
    console.log("end of update");
  }

  setupMidiOutputs() {
    console.log("setup outpus");
    // Clear existing options
    this.outputSelect.innerHTML = '<option value="">Select MIDI Output</option>';

    // Populate output dropdown
    const outputs = this.midiAccess.outputs.values();
    console.log(outputs);
    for (let output = outputs.next(); output && !output.done; output = outputs.next()) {
      const device = output.value;
      const option = document.createElement('option');
      option.value = device.id;
      option.textContent = `${device.name} (${device.manufacturer || 'Unknown'})`;
      this.outputSelect.appendChild(option);
    }

    this.outputSelect.addEventListener('change', (e)=> {
      console.log(e.target.value);
      this.selectMidiOutput(e.target.value);
    });
  }


  selectMidiOutput(deviceId) {
    if (!deviceId) {
      this.selectedOutput = null;
      this.sendMidiButton.disabled = true;  
      return;
    }

    this.selectedOutput = this.midiAccess.outputs.get(deviceId);
    console.log(this.selectedOutput);
    if (this.selectedOutput) {
      // sendMidiButton.disabled = false;
      // this should be done differently in the future
      this.serial_ui.style.display = "block"
      this.logMessage(`Connected to output: ${this.selectedOutput.name}`);
    }
  }

  handleMidiMessage(message) {
    const [command, note, velocity] = message.data;
    const commandType = command & 0xF0;
    const channel = (command & 0x0F) + 1;

    let messageType = '';
    switch (commandType) {
      case 0x80:
        messageType = 'Note Off';
        break;
      case 0x90:
        messageType = velocity === 0 ? 'Note Off' : 'Note On';
        break;
      case 0xA0:
        messageType = 'Aftertouch';
        break;
      case 0xB0:
        messageType = 'Control Change';
        break;
      case 0xC0:
        messageType = 'Program Change';
        break;
      case 0xD0:
        messageType = 'Channel Aftertouch';
        break;
      case 0xE0:
        messageType = 'Pitch Bend';
        break;
      default:
        messageType = 'Unknown';
    }

    const logEntry = `INPUT: ${messageType} Ch:${channel} Note:${note} Vel:${velocity} [${message.data.join(', ')}]`;
    this.this.logMessage(logEntry);
  }


  // MIDI Output Functions
  sendMidiNote() {
    if (!selectedOutput) {
      this.logMessage("ERROR: No MIDI output selected");
      return;
    }

    const note = parseInt(noteInput.value) || 60;
    const velocity = parseInt(velocityInput.value) || 64;
    const channel = parseInt(channelInput.value) || 1;

    // Validate inputs
    if (note < 0 || note > 127) {
      this.logMessage("ERROR: Note must be between 0-127");
      return;
    }
    if (velocity < 0 || velocity > 127) {
      this.logMessage("ERROR: Velocity must be between 0-127");
      return;
    }
    if (channel < 1 || channel > 16) {
      this.logMessage("ERROR: Channel must be between 1-16");
      return;
    }

    // Send Note On (0x90 + channel-1)
    const noteOn = [0x90 + (channel - 1), note, velocity];
    this.this.selectedOutput.send(noteOn);

    this.logMessage(`OUTPUT: Note On Ch:${channel} Note:${note} Vel:${velocity}`);

    // Send Note Off after 500ms
    setTimeout(() => {
      const noteOff = [0x80 + (channel - 1), note, 0];
      this.this.selectedOutput.send(noteOff);
      this.logMessage(`OUTPUT: Note Off Ch:${channel} Note:${note}`);
    }, 500);
  }

  sendControlChange(controlNumber, value, channel = 1) {
    if (!selectedOutput) {
      this.logMessage("ERROR: No MIDI output selected");
      return;
    }

    const controlChange = [0xB0 + (channel - 1), controlNumber, value];
    this.selectedOutput.send(controlChange);
    this.logMessage(`OUTPUT: Control Change Ch:${channel} Control:${controlNumber} Value:${value}`);
  }

  sendProgramChange(programNumber, channel = 1) {
    if (!selectedOutput) {
      this.logMessage("ERROR: No MIDI output selected");
      return;
    }

    const programChange = [0xC0 + (channel - 1), programNumber];
    this.selectedOutput.send(programChange);
    this.logMessage(`OUTPUT: Program Change Ch:${channel} Program:${programNumber}`);
  }

  logMessage(message) {
    // const timestamp = new Date().toLocaleTimeString();
    // const logEntry = document.createElement('div');
    // logEntry.textContent = `[${timestamp}] ${message}`;
    // midiMessages.appendChild(logEntry);
    // midiMessages.scrollTop = midiMessages.scrollHeight;

    console.log(message);
  }
}

// Event listeners for UI
// sendMidiButton.addEventListener('click', sendMidiNote);

// // Add some example buttons for common MIDI messages
// document.addEventListener('DOMContentLoaded', function() {
//   // Create additional UI elements if they don't exist
//   if (!document.getElementById('midiControls')) {

// });

const mc = new MIDIConnector()
mc.init()
// const mr = new MidiRelay()