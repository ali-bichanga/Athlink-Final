import { useState, useEffect } from "react";
import { Alert, Text, TextInput, View,TouchableOpacity,ScrollView } from 'react-native';
import { // for email/password authentication: 
         createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification,
         // for logging out:
         signOut
  } from "firebase/auth";
import { Button } from 'react-native-paper';
import { emailOf } from '../utils';
import { // for Firestore access (to store messages)
    collection, doc, addDoc, setDoc,
    query, where, getDocs, updateDoc,getDoc, onSnapshot, snapshotEqual
} from "firebase/firestore";

/**
 * Connect Component
 * 
 * This component enables users to connect with potential matches based on their sport preferences and skill levels.
 * It suggests users who play the same sport, have skill levels within the specified range, and are not already friends.
 * Users can choose to send friend requests to suggested matches or skip to the next one.
 * 
 * @component
 * @param {Object} route.params - firebaseProps.
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @returns {JSX.Element} JSX Element representing the Connect component.
 */
export default function Connect({route,navigation}) {
    const { firebaseProps,data=[] } = route.params;
    const db = firebaseProps.db;
    const auth= firebaseProps.auth;
    const userDocRef = doc(db, 'sports', auth.currentUser.uid);
    const [sport,setSport]= [];
    const [matchingUsers, setMatchingUsers] = useState([]);
    const [friends,setFriends] = useState([]);
    const [outgoingRequests,setOutgoingRequests]= useState([]);


  /**
   * 
   * @param {*} array1 
   * @param {*} array2 function 
   * @param {*} arraysEqual function to see if two arrays are equal
   * @returns returns true if and only if the two arrays of objects have the same objects. 
   */
    function arrayEquals(array1, array2) {
      if (array1.length !== array2.length) {
        return false;
      }
      console.log(array1,"NEXT",array2)
      for (const friend of array1) {
        if (!array2.includes(friend)) {
          return false;
        }
      for (const friend of array2) {
        if (!array1.includes(friend)) {
          return false;
        }
      }
      }
      return true;
    }
    
    /**
     * Get all friends and update friends state variable
     */
    async function getFriends() {
        const allfriends=[];
        const queryOne = query(collection(db, 'friends'), where('friend2','==',auth.currentUser.uid));
        const friendship = await getDocs(queryOne);
        //need to check both ways 
        const queryTwo = query(collection(db, 'friends'),where('friend1','==',auth.currentUser.uid));
        const friendshipCheck = await getDocs(queryTwo);

        const unsubscribeOne = onSnapshot(queryOne, (snapshot) => {
          const newFriends = [];
          snapshot.forEach((friend) => {
              const friendData = friend.data();
              newFriends.push(friendData.friend1);
          });
          
          // Subscribe to changes in the second query
          const unsubscribeTwo = onSnapshot(queryTwo, (snapshot) => {
              snapshot.forEach((friend) => {
                  const friendData = friend.data();
                  newFriends.push(friendData.friend2);
              });
  
              // Check if there's a change in friends list and update state accordingly
              if (!arrayEquals(newFriends, friends)) {
                  setFriends(newFriends);
              }
          });
  
          // Return the unsubscribe functions for both queries
          return () => {
              unsubscribeOne();
              unsubscribeTwo();
          };
      });
        
    }

    function updateFriends(newFriends) {
      const combinedFriends = [...new Set([...friends, ...newFriends])];
  
      if (!arrayEquals(combinedFriends, friends)) {
          setFriends(combinedFriends);
      }
  }


    /**
     * get all outgoing requests and update outgoing requests state variable
     */
    async function getOutgoingRequests() {
      const q = query(collection(db, 'requests'), where('from', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);

      const unsubscribe= onSnapshot(q,(snapshot)=> {
        const usersData=[];
        snapshot.forEach((doc)=> {
          const userData= doc.data();
          usersData.push(userData);
        })
      });
      // const usersData = [];
      // querySnapshot.forEach((currDoc) => {
      // // Access each document's data
      // const userData = currDoc.data();
      // usersData.push(userData);
      //  });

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
        console.log("REQUEST",request);
        outgoingUsers.push(request);
      }

      console.log('usersData',usersData);
      console.log("outgoing users",outgoingUsers);
      setOutgoingRequests(outgoingUsers);

      return unsubscribe;
    }

    /**
     * Checks if two users are friends 
     * @param {string} user1 uid of user we are trying to see if we are friends with
     * @returns true if user1  and current user are friends, false otherwise
     */
    function isFriends(user1) {
      console.log('FRIENDS',friends);
      console.log("CALLING THE FUNCTION???? ", user1,friends.includes(user1));
       if (friends.includes(user1)) {
        return true;
       }
       return false;
        
    }

    const navigateToOutgoingRequests = async() => {
      navigation.navigate("OutgoingRequests",{firebaseProps:firebaseProps,outgoingRequests:outgoingRequests,setOutgoingRequests:setOutgoingRequests});
    }
    /**
     * Sets matching users state to be all users that satisfy the following criteria:
     * 1. they play the same sport as current user
     * 2. Their skill level is >=  (the current users minimum skill preference-1)
     * 3. Their skill level is <=  (the current users maximum skill preference+1)
     */
    async function getMatches() {
        //first, get all friends of current users
        await getFriends();
      
        //get all outgoing requests 
        await getOutgoingRequests();

        const userSnapshot = await getDoc(userDocRef);
        const userData=userSnapshot.data();
        const currUserMin= userData.minSkillLevel;
        const currUserMax= userData.maxSkillLevel;
        const currSport= userData.sport;
        const q = query(collection(db, 'sports'), where('sport', '==', currSport), where('skillLevel','>=',currUserMin-1),where('skillLevel','<=',currUserMax+1));

        const unsubscribe = onSnapshot(q, (snapshot) => {
          const usersData = [];
          snapshot.forEach((doc) => {
              const userData = doc.data();
              usersData.push(userData);
          });
  
          // Filter out users based on outgoing requests and friends
          const filteredUsers = usersData.filter(user => {
              const userId = user._id;
              return !outgoingRequests.map(data => data.to).includes(userId) &&
                     !friends.includes(userId) &&
                     userId !== auth.currentUser.uid;
          });
          setMatchingUsers(filteredUsers);
      });

        // const querySnapshot = await getDocs(q);
        // let usersData = [];
        // querySnapshot.forEach((doc) => {
        // const userData = doc.data();
        // usersData.push(userData);
        //  });

         console.log("PART 1");
         // is this even needed now with my snapshot? Also what was the point of getting outgoing requests if I did this here 
         
         //filter out any users that you already sent a request to
        const requestq=query(collection(db, 'requests'), where('from', '==', auth.currentUser.uid));
        const requests = await getDocs(requestq);
        let requestsData = [];
        requests.forEach((doc) => {
        const reqData = doc.data();
        requestsData.push(reqData);});
        

        requestsData=requestsData.map(data=>data.to); //map all data so just the uid of the recipient is the data
        // console.log("REQUESTS",requestsData);
        // console.log(usersData);
        console.log(requestsData);
        usersData=usersData.filter(user=>!requestsData.includes(user._id)); 
        const outgoing= outgoingRequests.map(data=>data.to);

        usersData= usersData.filter(user=>!outgoingRequests.includes(user._id));

        // //filter out yourself as a potential match
        usersData=usersData.filter(user => user._id!==auth.currentUser.uid);

        // //filter out any users that you are already friends with 
        usersData= usersData.filter( (user)=>! isFriends(user._id));
        console.log("MADE IT HERE??",usersData);
       
        setMatchingUsers(usersData);

        return unsubscribe;
    }

    /**
     * Set Matching Users to be all users except the user at the 0th index
     * This is triggered when the current user decides whether to send a request or not to the user at the 0th index.
     */
    async function nextUser() {
        setMatchingUsers(matchingUsers.slice(1));
    }

    const requestsCollectionRef = collection(db, 'requests');
    /**
     * Get all users that match criteria for the current user
     */
    useEffect(() => {
        getMatches();
      }, [db, auth,friends]);

    //OUTLINE:
    // 
    useEffect(()=>{
      const unsubscribe= onSnapshot(userDocRef,(snapshot)=> {

      })
    })

    /**
     * Adds a request document to the requests collection in firebase. 
     * The user that this request was sent to will recieve the request in their notifications.
     */
    async function sendRequest() {
        const userSnapshot = await getDoc(userDocRef);
        const userData=userSnapshot.data();
        await addDoc(collection(db, 'requests'), {
            to: matchingUsers[0]._id,
            from:auth.currentUser.uid,
            name: userData.name,
            sport: userData.sport,
            goal: userData.goal,
            skillLevel: userData.skillLevel,
            minSkillLevel: userData.minSkillLevel,
            maxSkillLevel: userData.maxSkillLevel,
            availableDays: userData.availableDays,
        });

        //need to get info for outgoing requests
        

        setOutgoingRequests([...outgoingRequests,{
          to: matchingUsers[0]._id,
          from:auth.currentUser.uid,
          name: matchingUsers[0].name,
          sport: matchingUsers[0].sport,
          goal: matchingUsers[0].goal,
          skillLevel: matchingUsers[0].skillLevel,
          minSkillLevel: matchingUsers[0].minSkillLevel,
          maxSkillLevel: matchingUsers[0].maxSkillLevel,
          availableDays: matchingUsers[0].availableDays,
      }]);
        await nextUser();

    }
    
  const navigateToNotifications= async () => {
    navigation.navigate('Notifications',{firebaseProps:firebaseProps,friends:JSON.stringify(friends),setFriends:setFriends});
  }
    return (
        <View>
          <TouchableOpacity style={styles.connectButton} onPress={navigateToNotifications}>
                  <Text style={styles.connectButtonText}>Incoming Friend Requests</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.connectButton} onPress={navigateToOutgoingRequests}>
                  <Text style={styles.connectButtonText}>Outgoing Friend Requests</Text>
                </TouchableOpacity>


          {matchingUsers.length > 0 ? (
            <View style={styles.connectCard}>
              <Text style={styles.connectHeader}>
                We think {matchingUsers[0].name} would be a good match for you!
                {"\n"}<Text style={styles.label}><Text style={{fontWeight: 'bold'}}>Sport:</Text> {matchingUsers[0].sport}</Text>
                {"\n"}<Text style={styles.label}><Text style={{fontWeight: 'bold'}}>Goals for playing:</Text> {matchingUsers[0].goal}</Text>
                {"\n"}<Text style={styles.label}><Text style={{fontWeight: 'bold'}}>Skill Level:</Text> {matchingUsers[0].skillLevel}</Text>
                {"\n"}<Text style={styles.label}><Text style={{fontWeight: 'bold'}}>Availability:</Text> {matchingUsers[0].availableDays}</Text>

                
              </Text>
              <View style={styles.connectButtons}>
                <Text>Would you like to send a friend request?{"\n"}</Text> 
                <TouchableOpacity style={styles.connectYes} onPress={sendRequest}>
                  <Text style={styles.connectButtonText}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.connectNo} onPress={nextUser}>
                  <Text style={styles.connectButtonText}>No</Text>
                </TouchableOpacity>
              </View>
              
            </View>
            
          ) : (
            <Text>No new users on our platform match all of your preferences.</Text>
          )}
        </View>
      );
}

const styles = {
    label: {
        fontSize: 16,
        marginBottom: 8,
        color: '#555', 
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
        alignItems: 'center', 
      },
      connectButton: {
        width: '80%',
        padding: 15,
        marginBottom: 15,
        backgroundColor: '#3498db', // Blue color
        borderRadius: 5,
        alignItems: 'center',
        alignSelf: 'center',
      },
    
      connectHeader: {
        fontSize: 18,
        color: '#333',
        marginBottom: 10,
        textAlign: 'center', 
      },
      connectButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
      },
      connectYes: {
        padding: 10,
        marginRight: 10,
        backgroundColor: '#4caf50',
        borderRadius: 5,
        alignItems: 'center',
      },
      connectNo: {
        padding: 10,
        backgroundColor: '#f44336',
        borderRadius: 5,
        alignItems: 'center',
      },
      connectButtonText: {
        color: '#fff',
        fontWeight: 'bold',
      },
  };