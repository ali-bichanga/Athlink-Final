
import { useState, useEffect } from "react";
import { Alert, Text, TextInput, View,TouchableOpacity,ScrollView,KeyboardAvoidingView } from 'react-native';
import { // for email/password authentication: 
         createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification,
         // for logging out:
         signOut
  } from "firebase/auth";
import { Button } from 'react-native-paper';
import { emailOf } from '../utils';
import { // for Firestore access (to store messages)
    collection, doc, addDoc, setDoc,
    query, where, getDocs, updateDoc,getDoc
} from "firebase/firestore";
import styles from '../styles';

import { Picker } from '@react-native-picker/picker';

/**
 * Registration Component
 * 
 * This component allows users to register by providing information about their sport preferences and background.
 * It includes input fields for the user's name, chosen sport, goals, skill level, and availability.
 * Upon registration, the user's information is stored in the Firestore database under the 'sports' collection.
 * The user is then navigated to the 'Profile' screen to view their registered information.
 * 
 * @component
 * @param {Object} navigation - React Navigation object for navigating between screens.
 * @param {Object} route.params - Parameters passed to the component, including firebaseProps, initialSportData, and setSportsData.
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @param {Object} route.params.initialSportData - Initial data for the user's sport preferences and background.
 * @param {Function} route.params.setSportsData - Function to update the sportData in the parent component.
 * @returns {JSX.Element} JSX Element representing the Registration component.
 */
export default function Registration( {route,navigation} ) {
    const { firebaseProps,initialSportData,setSportsData } = route.params;
    //access sportData and setSportData from profile
    const db = firebaseProps.db;
    const auth= firebaseProps.auth;

    const [errorMsg, setErrorMsg] = useState('');
    const [sport,setSport]= useState('');
    const [goal, setGoals] = useState('');
    const [skillLevel, setSkillLevel] = useState(0);
    const [minSkillLevel, setMinSkillLevel] = useState(0);
    const [maxSkillLevel, setMaxSkillLevel] = useState(0);
    const [availableDays, setAvailableDays] = useState('');
    const [name,setName]= useState('');
    const [sportData,setSportData]= useState(initialSportData || {});


    const playTypeOptions = ['Match Play', 'Casual Play', 'Either one'];
    const skillLevelOptions = [0, 1, 2, 3, 4, 5];
     const sportsOptions = ['Tennis', 'Basketball', 'Volleyball', 'Squash', 'Golf', 'Swimming'];


  

    /**
     * Async function to call the collection sports and get the current data that is in that collection for current user.
     * Updates the sportData state variable.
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
     * Register a user's information to create their profile. 
     */
    const register = async() => {
        const newSport= {
          "name":name,
            "sport":sport,
            "goal":goal,
            "skillLevel":skillLevel,
            "minSkillLevel":minSkillLevel,
            "maxSkillLevel":maxSkillLevel,
            "availableDays":availableDays,
            
        }
        setSportData(newSport);
        
        
        await createProfile(newSport);

        await loadData();
    }

    /**
     * Creates a doc in the sports collection for the current user that represents their sport choice, background, and preferences.
     * Navigates to Profile once doc is created to render their information.
     * 
     * @param  sportInfo - An object that contains all inputted information about the user's sport background and preferences
     */
    const createProfile= async(sportInfo) => {
            //create a new object of the inputted information
            const updatedSportData = {
              ...initialSportData,
              name: sportInfo.name,
              sport: sportInfo.sport,
              goal: sportInfo.goal,
              skillLevel: sportInfo.skillLevel,
              minSkillLevel: sportInfo.minSkillLevel,
              maxSkillLevel: sportInfo.maxSkillLevel,
              availableDays: sportInfo.availableDays,
            };
            //setSportData in here
            setSportData((prevSportData) => ({
              ...prevSportData,
              name: sportInfo.name,
              sport: sportInfo.sport,
              goal: sportInfo.goal,
              skillLevel: sportInfo.skillLevel,
              minSkillLevel: sportInfo.minSkillLevel,
              maxSkillLevel: sportInfo.maxSkillLevel,
              availableDays: sportInfo.availableDays,
            }));
            //setSportsData function from profile
            setSportsData(updatedSportData);
            console.log("UPDATED SPORT DATA",updatedSportData);
            console.log("INITIAL SPORT DATA",initialSportData);
            console.log("SPORT DATA",sportData);
            //add user's information to sports collection in firebase
            await setDoc(doc(db, 'sports', auth.currentUser.uid), {
                              _id: auth.currentUser.uid,
                              name: sportInfo.name,
                              sport: sportInfo.sport,
                              goal: sportInfo.goal,
                              skillLevel: sportInfo.skillLevel,
                              minSkillLevel: sportInfo.minSkillLevel,
                              maxSkillLevel: sportInfo.maxSkillLevel,
                              availableDays: sportInfo.availableDays,
                            });
              

              await loadData();

              const userTestDoc= await getDoc(doc(db,'sports',auth.currentUser.uid));
              const userTestData= userTestDoc.data();

              console.log("TEST",userTestData);
             navigation.navigate('Profile',  { firebaseProps,data:userTestData});
            
        
    }

return (
    <ScrollView>
      <KeyboardAvoidingView style={newstyles.container}
        behavior={ 'padding' }>
      <View style={newstyles.container}>
        <View style={newstyles.form}>
          <Text style={newstyles.title}>Register User</Text>
          <View style={newstyles.inputContainer}>
            <Text>Enter Name</Text>
            <TextInput
              style={newstyles.textInput}
              placeholder="Enter Name"
              value={name}
              onChangeText={(text) => setName(text)}
            />
            </View>
          <View style={styles.inputContainer}>
             <Text>What sport are you looking to play?</Text>
             <Picker
               selectedValue={sport}
              onValueChange={(itemValue) => setSport(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Select a Sport" value="" />
              {sportsOptions.map((sport) => (
                <Picker.Item key={sport} label={sport} value={sport} />
              ))}
            </Picker>
          </View>

          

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

          <View style={newstyles.inputContainer} >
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
      </KeyboardAvoidingView>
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