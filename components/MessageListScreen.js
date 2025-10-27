import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import * as utils from '../utils';
import { Button } from 'react-native-paper';
import { // for Firestore access (to store messages)
  collection, doc, addDoc, setDoc,
  query, where, getDocs, getDoc
} from "firebase/firestore";



import fakeMessages from './fakeData'
/**
 * This function allows a user to view all their friends and select one to chat with
 * @param {*} route, navigation 
 * @returns a component that displays a list of all friends 
 */
export default function MessageListScreen({route, navigation}){
  //Variables for testing
  const fakeLoggedInUser = 'Alice'
  

  //props for storage and authentication
  const { loginProps, firebaseProps } = route.params;
  const auth = firebaseProps.auth;
  const db = firebaseProps.db;
  const storage = firebaseProps.storage;

  //State Variables
  const [friendsList, setFriendsList] = useState([]);

  /*
  function getFriendsListFakeData(user){
    const sentMessages = fakeMessages.filter((item) => {
      return item.author == user;
    })
    console.log("Sent Messages friends:")
    sentMessages.forEach(message => console.log(message.receiver))
    //get messages from receiver back to logged in user
    const receivedMessages = fakeMessages.filter((item) => {
      return item.receiver == user;
    })
    console.log("Received Messages friends:")
    receivedMessages.forEach(message => console.log(message.author))
    //consolidate all messages into 1 array and return it
    const allMessages = [...sentMessages, ...receivedMessages];
    
    const friendsDuplicates = allMessages.map(message => {
      if (message.author == user){
        return message.receiver
      }
      else{
        return message.author
      }

      })
    console.log("Friends List with Duplicates: ")
    friendsDuplicates.forEach((friend) => console.log(friend))

    const friendsUnique = [...new Set(friendsDuplicates)];
    console.log("Friends List w/o Duplicates: ")
    friendsUnique.forEach((friend) => console.log(friend))
    setFriendsList(friendsUnique)
    return(friendsUnique)
  }
  */
  
  /**
   * This function gets a user's list of friends from firebase and displays it
   * @param {*} user 
   * @returns an array of user IDs
   */
  async function getFriendsListFirebase(user){
    //query the friends database for a list of all friends
    //check messages to get the username
    const friendList1 = query(collection(db, 'friends'), where('friend1', '==', auth.currentUser.uid));
    const friendList2 = query(collection(db, 'friends'), where('friend2', '==', auth.currentUser.uid));


    const list1Snapshot = await getDocs(friendList1);
    const list2Snapshot = await getDocs(friendList2);

    const sentArray = list1Snapshot.docs.map(doc => doc.data());
    const receivedArray = list2Snapshot.docs.map(doc => doc.data());

    //consolidate all friends into 1 array 
    const allFriends = [...sentArray, ...receivedArray]; 

    console.log("Is all Friends an array: " + Array.isArray(allFriends));
    console.log("Types of elements in allFriends:", allFriends.map(item => typeof item));

    const friendsUnique = [...new Set(allFriends)];
        
    const allFriendsProfiles= [];
    let friendID;
    
    for (const friendDoc of friendsUnique) {
      if (friendDoc.friend1!==auth.currentUser.uid) {
        friendID=friendDoc.friend1;
        const friendProfile= await getDoc(doc(db,'sports',where('_id','==',friendID)));
        allFriendsProfiles.push(friendProfile);
    }
  }

  console.log("friend profiles: ");
    allFriendsProfiles.forEach((friend) => {
      console.log(friend.name)
    })
    let allFriendsDetails = allFriendsProfiles.map((friendProf) =>{
      friendName = friendProf.name;
      friendID = friendProf._id;
      return [friendID, friendName]
    })
    
    
   console.log("friend details: ");
    allFriendsDetails.forEach((friend) => {
      console.log(friend[1])
    })
    const finalFriendsList = allFriendsDetails.map((friend) => {return friend[1]})
    setFriendsList(finalFriendsList);
    return allFriendsDetails;

    /*
    const sentMessages = query(collection(db, 'messages'), where('author', '==', user));
    const receivedMessages = query(collection(db, 'messages'), where('receiver', '==', user));

    const sentSnapshot = await getDocs(sentMessages);
    const receivedSnapshot = await getDocs(receivedMessages);

    const sentArray = sentSnapshot.docs.map(doc => doc.data());
    const receivedArray = receivedSnapshot.docs.map(doc => doc.data());

    //consolidate all messages into 1 array and return it
    const allMessages = [...sentArray, ...receivedArray]; 

    const friendsDuplicates = allMessages.map(message => {
      if (message.author == user){
        return message.receiver
      }
      else{
        return message.author
      }

      })
    console.log("Friends List with Duplicates: ")
    friendsDuplicates.forEach((friend) => console.log(friend))

    const friendsUnique = [...new Set(friendsDuplicates)];
    console.log("Friends List w/o Duplicates: ");
    friendsUnique.forEach((friend) => console.log(friend));
    
    return friendsUnique;
    */
  }

  /**
   * This function is used to navigate to chat screen when a user selects a friend to chat with
   * @param {*} friendInfo is information about the friend the user is chatting with such as user ID
   */
  function moveToChatScreen(friendInfo){
    console.log("Chatting with: " + friendInfo[1]);
    navigation.navigate('Chat',{ loginProps: loginProps, firebaseProps: firebaseProps, friendUserName: friendInfo });
  }


  return (
    <View style={styles.container}>
      <Text style={styles.header}>All Friends</Text>
      <Button mode='contained' onPress = {() => getFriendsListFirebase(loginProps.loggedInUser.email)}>
        Display Friends
      </Button>
      <FlatList
        style={styles.friendList}
        data={friendsList}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => moveToChatScreen(item)}>
            <View style={styles.messageItem}>
              <Text style={styles.to}>{item[1]}</Text>
            </View>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => String(item[0])}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    marginTop: 10,
    fontSize: 20,
    fontWeight: 'bold',
  },
  friendList: {
    width: '90%',
    marginTop: 5,
  },
  messageItem: {
    marginTop: 5,
    marginBottom: 5,
    backgroundColor: 'bisque',
    color: 'black',
    borderWidth: 1,
    borderColor: 'blue',
    padding: 10,
  },
  to: {
    color: 'blue',
    fontWeight: 'bold',
  },
  content: {
    color: 'black',
  },
});