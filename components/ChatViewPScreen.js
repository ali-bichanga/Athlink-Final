
/*
Attributions: This code is adapted from Franklyn Turbak's ChatApp and Simple Sorting App
*/

import { useState, useEffect } from "react";
import { FlatList, StyleSheet,  Text, TextInput, View } from 'react-native';
import { Button } from 'react-native-paper';
import * as utils from '../utils';
import globalStyles from '../styles';
import { // for Firestore access (to store messages)
  collection, doc, addDoc, setDoc,
  query, where, getDocs
} from "firebase/firestore";
//import fakeMessages from './fakeData'

/**
 * 
 * @param {*} param0 firebaseProps and friendDetails
 * @returns a component that displays a chat between 2 friends
 */
export default function ChatViewPScreen({ route }){
  //fake user to use for sample data
  //const fakeLoggedInUser = 'Alice'
  //const fakeReceiver = 'Bob'
  const fakeReceiverFirebase = 'hannahkimura@gmail.com'

  //props for storage and authentication
  const { firebaseProps, friendDetails } = route.params;
  const auth = firebaseProps.auth;
  const db = firebaseProps.db;
  const storage = firebaseProps.storage;


  //State variables
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [isComposingMessage, setIsComposingMessage] = useState(false);

  
  /**
   * This function gets current messages for the given channel from Firebase's Firestore
   */ 
  async function firebaseGetMessages(sender, receiver) {
    //with author as sender and receiver as receiver & vice versa
    const sentMessages = query(collection(db, 'messages'), where('authorUID', '==', sender), where('receiverUID', '==', receiver));
    const querySnapshotSent = await getDocs(sentMessages);
    const receivedMessages = query(collection(db, 'messages'), where('authorUID', '==', receiver), where('receiverUID', '==', sender));
    const querySnapshotReceived = await getDocs(receivedMessages);
    let messages = []; 
    querySnapshotSent.forEach(doc => {
        messages.push(docToMessage(doc));
    });
    
    
    querySnapshotReceived.forEach(doc => {
      messages.push(docToMessage(doc))
    });
    
    const sortedMessages = sortArray(messages)
    setSelectedMessages( sortedMessages );
    return sortedMessages;
  }

  /**
   * This function converts a Firebase message doc to a local message object
   * 
   * @param msgDoc is the message doc that has is in human readable form
   */ 
  function docToMessage(msgDoc) {

    const data = msgDoc.data();
    return data
  }

  //function to sort messages by timestamp
  function sortArray(array){
    function comparator(datum1, datum2){
      const val1 = datum1.timestamp;
      const val2 = datum2.timestamp;

      return val2 > val1 ? -1 : val2 < val1 ? 1 : 0;
    }

    let arrayCopy = [...array];
    return arrayCopy.sort(comparator);
  }
  

  /**
   * This function displays a single chat message item
   * @param {string} message is a message object that is to be displayed 
   * @returns a rendering of a single message 
   */
  const MessageItem = ( { message } ) => { 
    return (
      <View style={styles.messageItem}>
        <Text style={styles.messageDateTime}>{utils.formatDateTime(message.timestamp)}</Text>
        <Text style={styles.messageAuthor}>{message.author}</Text>
        <Text style={styles.messageContent}>{message.content}</Text>
      </View> 
    ); 
  }
  /**
   * This function renders all messages between 2 people in a chat
   * @returns all the messages between 2 friends
   */
  function DisplayMessagePane() {
    return (
    <View style={styles.displayPane}>
    <Text style={styles.header}>{friendDetails.name}</Text>
    <Text style={styles.header}>Messages</Text> 
    {/*<Button onPress = {() => setSelectedMessages(sortArray(getMessages(fakeLoggedInUser, fakeReceiver)))}>
      Display Messages
    </Button>*/}
    <Button onPress = {() => firebaseGetMessages(auth.currentUser.uid, friendDetails._id)}>
      Display Messages
    </Button>
    {(selectedMessages.length === 0) ? 
      <Text>No messages to display</Text> :
      <FlatList style={styles.messageList}
        // reverse messages to show most recent first
        data={selectedMessages} 
        renderItem={ datum => <MessageItem message={datum.item}></MessageItem>} 
        // keyExtractor extracts a unique key for each item, 
        // which removes warnings about missing keeys 
        keyExtractor={item => item.timestamp} 
      />}
    </View>
    );
  }

  /**
   * Open an area for message composition. Currently uses conditional formatting
   * (controlled by isComposingMessage state variabel) to do this within ChatViewScreen,
   * but really should be done by a Modal or separate screen. 
   */ 
  function composeMessage() {
    setIsComposingMessage(true);
  }

  /**
   * Cancel the current message composition. 
   * This is the action for the Cancel button in the message composition pane.
   */ 
  function cancelMessage() {
    setIsComposingMessage(false);
  }

  
  /**
   * Post a message to Firebase's Firestore by adding a new document
   * for the message in the "messages" collection. It is expected that 
   * msg is a JavaScript object with fields timestamp, date, author, 
   * channel, and content.
   */ 
  async function firebasePostMessage(msg) {
    
    const timestampString = msg.timestamp.toString(); 
    
    console.log(`firebasePostMessage ${JSON.stringify(msg)}`);
    await setDoc(
        // First argument to setDoc is a doc object 
        doc(db, "messages", timestampString), 
        msg);
  }


  /**
   * This function displays a component that allows users to compose a message
   * @returns 
   */
  function ComposeMessagePane() {

    // Lyn sez: dunno why, but declaring this state variable *outside*
    // of this local component causes keyboard to close every time
    // a character is typed. 
    const [textInputValue, setTextInputValue] = useState('');

    /**
     * Post a message with local data
     */ 
    /* 
    function postMessage() {
      setIsComposingMessage(false); // remove composition pane
      setTextInputValue(''); // clear text input for next time
      const now = new Date();
      const timestamp = now.getTime(); // millsecond timestamp
      const newMessage = {
        'author': fakeLoggedInUser, 
        'timestamp': timestamp,  
        'content': textInputValue, 
        'receiver': fakeReceiver,
      }
      
      // Want to see new message immediately, no matter what,
      // independent of local vs Firebase mode. 
      setSelectedMessages([...selectedMessages, newMessage]);
    }
    */

    /**
     * Post a message to the the currently selected chat room.
     */ 
    async function postMessage() {
      // Keyboard.dismiss(); // hide the keyboard upon posting
      setIsComposingMessage(false); // remove composition pane
      setTextInputValue(''); // clear text input for next time
      const now = new Date();
      const timestamp = now.getTime(); // millsecond timestamp
      const newMessage = {
        'authorUID': auth.currentUser.uid, 
        'author' : auth.currentUser.displayName,
        'timestamp': timestamp, 
        'content': textInputValue, 
        'receiverUID': friendDetails._id,
        'receiver' : friendDetails.name,
      }
      
      // Want to see new message immediately, no matter what,
      // independent of local vs Firebase mode. 
      setSelectedMessages([...selectedMessages, newMessage]);
      firebasePostMessage(newMessage);
    }
    
  
    return (
      isComposingMessage &&
      <View style={styles.composePane}>
        <TextInput
          multiline
          placeholder="message text goes here"
          style={styles.textInputArea}
          value={textInputValue} 
          onChangeText={setTextInputValue}
        />
        
        <View style={globalStyles.buttonHolder}>
          <Button
            mode="contained" 
            style={globalStyles.button}
            labelStyle={globalStyles.buttonText}
            onPress={cancelMessage}>
            Cancel
          </Button>
          
          <Button
            mode="contained" 
            style={globalStyles.button}
            labelStyle={globalStyles.buttonText}
            onPress={postMessage}>
            Post
          </Button>
        </View>
      </View>
    );
  }


  return (
    <View style={globalStyles.screen}>
    <DisplayMessagePane/>
    <ComposeMessagePane/>
    {
    !isComposingMessage &&
    <Button
        mode="contained" 
        style={globalStyles.button}
        labelStyle={globalStyles.buttonText}
        onPress={composeMessage}>
      Compose Message
    </Button>
}
    </View>
  );
  }

  const styles = StyleSheet.create({
  header: {
    marginTop: 10,
    fontSize: 20,
    fontWeight: 'bold'
  },
  pickerStyles:{
    width:'70%',
    backgroundColor:'plum',
    color:'black'
  },
  messageList: {
    width:'90%',
    marginTop: 5,
  },
  messageItem: {
    marginTop: 5,
    marginBottom: 5,
    backgroundColor:'bisque',
    color:'black',
    borderWidth: 1,
    borderColor: 'blue',
  },
  messageDateTime: {
    paddingLeft: 5,
    color:'gray',
  },
  messageAuthor: {
    paddingLeft: 5,
    color:'blue',
  },
  messageContent: {
    padding: 5,
    color:'black',
  },
  composePane: {
    width:'70%',
    borderWidth: 1,
    borderColor: 'blue',
  },
  displayPane: {
    width:'100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInputArea: {
    fontSize: 14, 
    padding: 5,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  composeButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 10,
      backgroundColor: 'salmon',
      marginLeft: 10,
  },
  bigImage: {
      width: 300,
      height: 300,
      margin: 20
  },
  thumbnail: {
      width: 90,
      height: 90,
      margin: 10
  },
});