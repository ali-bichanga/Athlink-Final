import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import * as utils from '../utils';
import { Button } from 'react-native-paper';
import { // for Firestore access (to store messages)
  collection, doc, addDoc, setDoc,
  query, where, getDocs, getDoc
} from "firebase/firestore";


//Need to change friend to get from 'friend database' may need to add Uid to each message

export default function MessageListScreen({route, navigation}){
  //Variables for testing
  const fakeLoggedInUser = 'Alice'
  

  //props for storage and authentication
  const { firebaseProps } = route.params;
  const auth = firebaseProps.auth;
  const db = firebaseProps.db;
  const storage = firebaseProps.storage;

  //State Variables
  const [friendsList, setFriendsList] = useState([]);

  
  

  async function getFriendsListFirebase(){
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

    console.log("GETS HERE??",allFriends);

    const friendsUnique = [...new Set(allFriends)];
    console.log("FRIENDS UNIQUE",friendsUnique);
    console.log("CURRENT USER",auth.currentUser.uid);
    const allFriendsProfiles= [];
    let friendID;
    
    for (const friendDoc of friendsUnique) {
        console.log(friendDoc);
      if (friendDoc.friend1!==auth.currentUser.uid) {
        friendID=friendDoc.friend1;
        console.log(friendID);
        const friendProfile= await getDoc(doc(db,'sports',friendID));
        console.log("GETS HERE AFTER GETTING PROFILE",friendProfile);
        const data= friendProfile.data();
        allFriendsProfiles.push({"_id":data._id,"name":data.name});
    }
  }
  console.log("HERE AT END OF FUNCTION",allFriendsProfiles);
  setFriendsList(allFriendsProfiles);
  return allFriendsProfiles;
  }


  function moveToChatScreen(friendInfo){
    console.log("Chatting with: " + friendInfo);
    navigation.navigate('Chat',{ firebaseProps: firebaseProps, friendDetails: friendInfo });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>All Messages</Text>
      <Button onPress = {async() => await getFriendsListFirebase()}>
        Display Friends
      </Button>
      <FlatList
        style={styles.friendList}
        data={friendsList}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => moveToChatScreen(item)}>
            <View style={styles.messageItem}>
              <Text style={styles.to}>{item.name}</Text>
            </View>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item._id}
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