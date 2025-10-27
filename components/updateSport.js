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
    query, where, getDocs, updateDoc,getDoc
} from "firebase/firestore";
import styles from '../styles';

import { Picker } from '@react-native-picker/picker';
/**
 * UpdateSport Component
 * 
 * This component is used to update a user's  sport-related information when they choose a new sport. This
 * information includes including goals, perceived skill level, minimum skill level preference, maximum skill 
 * level preference, and availability.The updated information is stored in the Firebase sports collection.
 * 
 * @component
 * @param {Object} navigation - React Navigation object for navigating between screens.
 * @param {Object} route.params -  firebaseProps, and initialSportData.
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @param {Object} route.params.initialSportData - Initial sport-related data (from Profile)
 * @returns {JSX.Element} JSX Element representing the UpdateSport component.
 */
export default function UpdateSport( {route,navigation} ) {
    const { firebaseProps,initialSportData,sport } = route.params;
    const db = firebaseProps.db;
    const auth= firebaseProps.auth;
    const [errorMsg, setErrorMsg] = useState('');
    const [goal, setGoals] = useState('');
    const [skillLevel, setSkillLevel] = useState(0);
    const [minSkillLevel, setMinSkillLevel] = useState(0);
    const [maxSkillLevel, setMaxSkillLevel] = useState(0);
    const [availableDays, setAvailableDays] = useState('');
    const [name,setName]= useState('');
    const [sportData,setSportData]= useState(initialSportData || {});


    const playTypeOptions = ['Match Play', 'Casual Play', 'Either one'];
    const skillLevelOptions = [0, 1, 2, 3, 4, 5];

    /**
   * Gets most updated doc from sports collection for current user and sets the sportsData variable to be this updated information.
   */
    const loadData= async() => {
        try {
          const sportsRef = doc(db, 'sports', auth.currentUser.uid);
          const sportsSnapshot = await getDoc(sportsRef);
  
          if (sportsSnapshot.exists()) {
            const sportData = sportsSnapshot.data();
            setSportData(sportData);
          } else {
            console.log('Document does not exist!');
          }
        } catch (error) {
          console.error('Error loading sports data:', error.message);
        }
  }
 
    /**
     * Set newSport to be the updated inputted information for the new sport, and call createProfile,
     *  which updates all of that information in the sports collection in firebase
     */
    const register = async() => {
        const newSport= {
            "sport":sport,
            "goal":goal,
            "skillLevel":skillLevel,
            "minSkillLevel":minSkillLevel,
            "maxSkillLevel":maxSkillLevel,
            "availableDays":availableDays,
            
        }
        
        
        await createProfile(newSport);

        await loadData();
    }
   
    /**
     * Updates a user's information for the new sport that they chose.
     * 
     * @param {Object} sportInfo the updated sport information (contains users updated goal,skilllevel,
     * minSkillelevel prefernece, maxSkillLevel preference, and availability)
     */
    const createProfile= async(sportInfo) => {
            initialSportData.sport=sport;
            initialSportData.goal=goal;
            initialSportData.skillLevel=skillLevel;
            initialSportData.minSkillLevel=minSkillLevel;
            initialSportData.maxSkillLevel=maxSkillLevel;
            initialSportData.availableDays=availableDays;
            await updateDoc(doc(db, 'sports', auth.currentUser.uid), {
                goal: sportInfo.goal,
              });
              await updateDoc(doc(db, 'sports', auth.currentUser.uid), {
                skillLevel: sportInfo.skillLevel,
              });

              await updateDoc(doc(db, 'sports', auth.currentUser.uid), {
                minSkillLevel: sportInfo.minSkillLevel,
              });

              await updateDoc(doc(db, 'sports', auth.currentUser.uid), {
                maxSkillLevel: sportInfo.maxSkillLevel,
              });

              await updateDoc(doc(db, 'sports', auth.currentUser.uid), {
                availableDays: sportInfo.availableDays,
              });

              await loadData();

              const userTestDoc= await getDoc(doc(db,'sports',auth.currentUser.uid));
              const userTestData= userTestDoc.data();

              console.log("TEST",userTestData);
             navigation.navigate('Profile',  {  firebaseProps});

        
    }

return (
    <ScrollView>
      <View style={newstyles.container}>
        <View style={newstyles.form}>
          <Text style={newstyles.title}>Register User</Text>

          

          <View style={styles.inputContainer}>
            <Text>What are your goals for playing this sport?</Text>
            <Picker
              selectedValue={goal}
              onValueChange={(itemValue) => setGoals(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Select Play Type" value="" />
              {playTypeOptions.map((playType) => (
                <Picker.Item key={playType} label={playType} value={playType} />
              ))}
            </Picker>
          </View>

          <View style={styles.inputContainer}>
            <Text>Select Your Perceived Skill Level for this sport: 0=complete beginner, 5=expert</Text>
            <Picker
              selectedValue={skillLevel}
              onValueChange={(itemValue) => setSkillLevel(itemValue)}
              style={styles.picker}
            >
              {skillLevelOptions.map((level) => (
                <Picker.Item key={level} label={`${level}`} value={level} />
              ))}
            </Picker>
          </View>

          <View style={styles.inputContainer}>
            <Text>Specify the minimum skill level you desire in the athletes you connect with for this sport.</Text>
            <Picker
              selectedValue={minSkillLevel}
              onValueChange={(itemValue) => setMinSkillLevel(itemValue)}
              style={styles.picker}
            >
              {skillLevelOptions.map((level) => (
                <Picker.Item key={level} label={`${level}`} value={level} />
              ))}
            </Picker>
          </View>

          <View style={styles.inputContainer}>
            <Text>Specify the maximum skill level you desire in the athletes you connect with for this sport.</Text>
            <Picker
              selectedValue={maxSkillLevel}
              onValueChange={(itemValue) => setMaxSkillLevel(itemValue)}
              style={styles.picker}
            >
              {skillLevelOptions.map((level) => (
                <Picker.Item key={level} label={`${level}`} value={level} />
              ))}
            </Picker>
          </View>

          <View style={newstyles.inputContainer}>
            <Text>Available Days</Text>
            <TextInput
              style={newstyles.textInput}
              placeholder="Enter days available"
              value={availableDays}
              onChangeText={(text) => setAvailableDays(text)}
            />
          </View>


          <TouchableOpacity onPress={register} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Register'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

}
const newstyles = {
    container: {
      flex: 1,
      padding: 20,
      justifyContent: 'center',
    },
    form: {
      backgroundColor: '#fff',
      padding: 20,
      borderRadius: 10,
      elevation: 3,
    },
    title: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 20,
    },
    inputContainer: {
      marginBottom: 20,
    },
    picker: {
    alignSelf: 'center',
      height: 50,
      width: '100%',
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 5,
      marginBottom: 10, 
    },
    textInput: {
      height: 40,
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 5,
      paddingHorizontal: 10,
      marginBottom: 20,
    },
    button: {
      backgroundColor: '#4CAF50',
      padding: 10,
      borderRadius: 5,
      alignItems: 'center',
      marginBottom: 10,
    },
    buttonText: {
      color: '#fff',
      fontWeight: 'bold',
    },
    registerButton: {
        backgroundColor: '#4CAF50',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 20,
      },
      registerButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18, 
      },
  };