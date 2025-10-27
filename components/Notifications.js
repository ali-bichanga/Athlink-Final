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
 * Notifications Component
 * 
 * This component displays friend requests received by the current user.
 * It provides functionality to accept or reject friend requests, updating the requests and
 * friends collections in Firebase accordingly.
 * 
 * @component
 * @param {Object} navigation - React Navigation object for navigating between screens.
 * @param {Object} route.params -  firebaseProps.
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @returns {JSX.Element} JSX Element representing the Notifications component.
 */
export default function Notifications({route,navigation}) {
    const { firebaseProps,friends,setFriends } = route.params;
    
    const db = firebaseProps.db;
    const auth= firebaseProps.auth;
    const userDocRef = doc(db, 'sports', auth.currentUser.uid);
    const [friendRequests, setFriendRequests] = useState([]);

    useEffect(() => {
      // Parse the friends string into an array
      const parsedFriends = JSON.parse(friends);
  
      // Now you can use the parsedFriends array in your component
      console.log('Parsed Friends:', parsedFriends);
  
      // If needed, update the friends state using setFriends
      setFriends(parsedFriends);
    }, [friends, setFriends]);
    //1. need to get all requests for a user
    //2. Requests: Collection: from: uid, to: uid


    /**
     * Get all current requests to the current user
     */
    const getRequests= async() => {
        const q = query(collection(db, 'requests'), where('to', '==', auth.currentUser.uid));
        const querySnapshot = await getDocs(q);
        const usersData = [];
        querySnapshot.forEach((currDoc) => {
        // Access each document's data
        const userData = currDoc.data();
        usersData.push(userData);
         });
        setFriendRequests(usersData);
    }
    /**
     * When this page is navigated to, it will immediately get all requests to the current user
     */
    useEffect(() => {
        getRequests();
      }, [db, auth]);
    /**
     * Creates a document in the friends collection in firebase which contains {Friend1:uid, Friend2:uid}, 
     * and delete the request from the requests collection in firebase
     * @param {string} from the uid of the user that sent that request to the current user
     */
    async function acceptRequest(from) {
        await addDoc(collection(db, 'friends'), {
            friend1: from,
            friend2:auth.currentUser.uid,
        });

        // //add new friend to friends state variable
        // setFriends(friends+ [from]);


        //delete any requests between these two people
        const q = query(collection(db, 'requests'), where('to', '==', auth.currentUser.uid),where('from','==',from));
        const querySnapshot = await getDocs(q);

        querySnapshot.forEach(async (currDoc)=> {
            try {
                const docToDelete= doc(db,'requests',currDoc.id);
                await deleteDoc(docToDelete);
            }
            catch(e) {
                console.log(e);
            }
        });
        //technically, they both could have sent each other a request, so need to delete other way around as well
        //delete any requests between these two people
        const newQ = query(collection(db, 'requests'), where('to', '==', from),where('from','==',auth.currentUser.uid));
        const newQSnap = await getDocs(newQ);

        newQSnap.forEach(async (currDoc)=> {
            try {
                const docToDelete= doc(db,'requests',currDoc.id);
                await deleteDoc(docToDelete);
            }
            catch(e) {
                console.log(e);
            }
        })

        //update friendRequests state so it doens't show anymore in Notifications
        await getRequests();
        const newData= [...friends,from]
        navigation.navigate("Connect",{firebaseProps:firebaseProps,data:newData})

    }
    /**
     * Delete the request from requests collection, and remove the request from notifications page.
     * @param {string} from the uid of the user that sent that request to the current user
     */
    async function rejectRequest(from) {
        //delete request from collection
        const q = query(collection(db, 'requests'), where('to', '==', auth.currentUser.uid),where('from','==',from));
        const querySnapshot = await getDocs(q);

        querySnapshot.forEach(async (currDoc)=> {
            try {
                const docToDelete= doc(db,'requests',currDoc.id);
                await deleteDoc(docToDelete);
            }
            catch(e) {
                console.log(e);
            }
        })

        //update friendRequests state so it doesn't show in notifs anymore
        await getRequests();
    }
    
    

    return (
      <ScrollView>
        <View>
            <Text style={styles.title}>FRIEND REQUESTS</Text>
          {friendRequests.length > 0 ? (
            friendRequests.map((request, index) => (
              <View key={index} style={styles.connectCard}>
                <TouchableOpacity
                  style={styles.userNameButton}
                  onPress={() => navigation.navigate('UserProfile', {  firebaseProps, initialUserData: request })}
                >
                  <Text style={styles.userNameButtonText}>
                    {"\n"}User: {request.name}
                  </Text>
                </TouchableOpacity>
                <View style={styles.connectButtons}>
                   <TouchableOpacity style={styles.connectYes} onPress={()=>acceptRequest(request.from)}>
                  <Text style={styles.connectButtonText}>Accept</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.connectNo} onPress={()=>rejectRequest(request.from)}>
              <Text style={styles.connectButtonText}>Reject</Text>
               </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text>You have no friend requests right now.</Text>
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