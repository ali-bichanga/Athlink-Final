import { useState, useEffect } from "react";
import { Alert, Text, TextInput, View,TouchableOpacity,ScrollView } from 'react-native';
import { // for email/password authentication: 
         createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification,
         // for logging out:
         signOut
  } from "firebase/auth";
import { Button } from 'react-native-paper';
import { emailOf } from '../utils';
import { useNavigation } from '@react-navigation/native';
import { // for Firestore access (to store messages)
    collection, doc, addDoc, setDoc,
    query, where, getDocs, updateDoc,getDoc,deleteDoc
} from "firebase/firestore";


/**
 * Outgoing Requests Component
 * 
 * This component displays friend requests received by the current user.
 * It provides functionality to accept or reject friend requests, updating the requests and
 * friends collections in Firebase accordingly.
 * 
 * @component
 * @param {Object} navigation - React Navigation object for navigating between screens.
 * @param {Object} route.params -  firebaseProps,outgoingRequests, setOutgoingRequests
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @returns {JSX.Element} JSX Element representing the Notifications component.
 */
export default function OutgoingRequests({route,navigation}) {
  const { firebaseProps,outgoingRequests,setOutgoingRequests } = route.params;
  console.log("OUTGOING REQUESTS",outgoingRequests);

  const db = firebaseProps.db;
  const auth= firebaseProps.auth;
  const userDocRef = doc(db, 'sports', auth.currentUser.uid);

  //1. need to get all requests for a user
  //2. Requests: Collection: from: uid, to: uid


  /**
   * Get all current outgoing requests to the current user
   */
  const getRequests= async() => {
      const q = query(collection(db, 'requests'), where('from', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      const usersData = [];
      querySnapshot.forEach((currDoc) => {
      // Access each document's data
      const userData = currDoc.data();
      usersData.push(userData);
       });

      const outgoingUsers= [];
      for (const user of usersData) {
        const userDoc=await getDoc(doc(db, 'sports', user.to));
        const userDocData= userDoc.data();
        const request= {to: user.to,
        from:auth.currentUser.uid,
        name: userDocData.name,
        sport: userDocData.sport,
        goal:userDocData.goal,
        skillLevel: userDocData.skillLevel,
        minSkillLevel: userDocData.minSkillLevel,
        maxSkillLevel: userDocData.maxSkillLevel,
        availableDays: userDocData.availableDays};
        outgoingUsers.push(request);
      }

      console.log('usersData',usersData);
      setOutgoingRequests(outgoingUsers);
      console.log("OUTGOING REQUESTS",outgoingRequests);
  }
  /**
   * When this page is navigated to, it will immediately get all outgoing requests from the current user
   */
  useEffect(() => {
      getRequests();
    }, [db, auth]);
  

  
  

  return (
    <ScrollView>
      <View>
          <Text style={styles.title}>FRIEND REQUESTS</Text>
        {outgoingRequests.length > 0 ? (
          outgoingRequests.map((request, index) => (
            <View key={index} style={styles.connectCard}>
              <TouchableOpacity
                style={styles.userNameButton}
                onPress={() => navigation.navigate('UserProfile', {  firebaseProps, initialUserData: request })}
              >
                <Text style={styles.userNameButtonText}>
                  {"\n"}User: {request.name}
                </Text>
              </TouchableOpacity>
            
            </View>
          ))
        ) : (
          <Text>You have no unanswered friend requests right now.</Text>
        )}
      </View>
      </ScrollView>
    );
   
}

const styles = {
  title: {
      marginTop:10,
      fontSize: 24,
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#555', // Text color
    },

  userNameButton: {
      backgroundColor: 'blue',
      padding: 10,
      borderRadius: 8,
      marginBottom: 10,
    },
    userNameButtonText: {
      color: 'white',
      textDecorationLine: 'underline', // Underline the text
    },
  
    connectCard: {
      backgroundColor: '#fff',
      borderColor: '#e0e0e0',
      borderRadius: 5,
      padding: 20,
      shadowColor: 'rgba(0, 0, 0, 0.1)',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      margin: 20,
    },
    connectHeader: {
      fontSize: 18,
      color: '#333',
      marginBottom: 10,
    },
    connectButtons: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 10,
    },
    connectYes: {
      flex: 1,
      padding: 10,
      marginRight: 10,
      backgroundColor: '#4caf50',
      borderRadius: 5,
      alignItems: 'center',
    },
    connectNo: {
      flex: 1,
      padding: 10,
      backgroundColor: '#f44336',
      borderRadius: 5,
      alignItems: 'center',
    },
    connectButtonText: {
      color: '#fff',
    },
};