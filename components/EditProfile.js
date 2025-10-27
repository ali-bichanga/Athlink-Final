import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet,Button,ScrollView,KeyboardAvoidingView} from 'react-native';
import { collection, query, where, getDocs,doc,addDoc,setDoc,getDoc,updateDoc } from 'firebase/firestore';
import { Picker } from '@react-native-picker/picker';
import styles from '../styles';

/**
 * EditSportForm Component
 * 
 * This component provides a form for users to edit their sport-related information.
 * It allows users to update their sport, name, goals, skill level, min skill preference,
 * max skill preference, and availability. The updated information is then stored in Firebase.
 * 
 * @component
 * @param {Object} navigation - React Navigation object for navigating between screens.
 * @param {Object} route.params - firebaseProps and initialSportData.
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @param {Object} route.params.initialSportData - Initial sport-related data to be displayed in the form.
 * @returns {JSX.Element} JSX Element representing the EditSportForm component.
 */
const EditSportForm = ({ route,navigation }) => {
    const { firebaseProps,initialSportData } = route.params;
    const db = firebaseProps.db;
    const auth= firebaseProps.auth;
        
    console.log("HERE",initialSportData);
  
  

  const [sport,setSport]= useState(initialSportData.sport || '');
  const [minSkillLevel,setMinSkillLevel]= useState(initialSportData.minSkillLevel || 0);
  const [maxSkillLevel,setMaxSkillLevel]= useState(initialSportData.maxSkillLevel || 5);
  const [availableDays,setAvailableDays]=useState(initialSportData.availableDays || '');
  const [skillLevel,setSkillLevel]= useState(initialSportData.skillLevel || 0);
  const [goal,setGoals]= useState(initialSportData.goal || '');
  const [name,setName]= useState(initialSportData.name || '');
  const sportsOptions = ['Tennis', 'Basketball', 'Volleyball', 'Squash', 'Golf', 'Swimming'];
    const playTypeOptions = ['Match Play', 'Casual Play', 'Either one'];
    const skillLevelOptions = [0, 1, 2, 3, 4, 5];

  /**
   * Updates the sport for current user, and then navigates to UpdateSport page, where user fills out all 
   * of their background info and preferences for the chosen sport
   */
  const updateSport = async() => {
    try{
        const sportsRef = doc(db, 'sports', auth.currentUser.uid);
        await updateDoc(sportsRef,{sport:sport});
        navigation.navigate('UpdateSport', {firebaseProps,initialSportData:initialSportData,sport:sport});
    }
    catch {
        //womp womp
    }
  }
  /**
   * Updates the name for current user
   */
  const updateName = async() => {
    try{
        const sportsRef = doc(db, 'sports', auth.currentUser.uid);
        await updateDoc(sportsRef,{name:name});
        const newData = {...initialSportData, name};
        navigation.navigate('Profile',  { firebaseProps:firebaseProps,data: newData });
        
    }
    catch {
    }
  }

  /**
   * Updates the min skill level preference the user has for connecting with other athletes that play the same sport
   */
  const updateMinSkill = async() => {
    try{
        const sportsRef = doc(db, 'sports', auth.currentUser.uid);
        await updateDoc(sportsRef,{minSkillLevel:minSkillLevel});
        const newData = {...initialSportData, minSkillLevel};
        navigation.navigate('Profile',  { firebaseProps:firebaseProps,data: newData });
     
    }
    catch {
        //womp womp
    }
  }
  /**
   * Updates the max skill level preference the user has for connecting with other athletes that play the same sport
   */
  const updateMaxSkill = async() => {
    try{
        const sportsRef = doc(db, 'sports', auth.currentUser.uid);
        await updateDoc(sportsRef,{maxSkillLevel:maxSkillLevel});
        const newData = {...initialSportData, maxSkillLevel};
        navigation.navigate('Profile',  { firebaseProps:firebaseProps,data: newData });

    }
    catch {
        //womp womp
    }
  }

  /**
   * Updates the goal that a user has for their current sport
   */
  const updateGoal = async() => {
    try{
        const sportsRef = doc(db, 'sports', auth.currentUser.uid);
        await updateDoc(sportsRef,{goal:goal});
        const newData = {...initialSportData, goal};
        navigation.navigate('Profile',  { firebaseProps:firebaseProps,data: newData });
    }
    catch {
        //womp womp
    }

  }
  /**
   * Updates availabiltiy a user has
   */
  const updateAvailableDays = async() => {
    try{
        const sportsRef = doc(db, 'sports', auth.currentUser.uid);
        await updateDoc(sportsRef,{availableDays:availableDays});
        const newData = {...initialSportData, availableDays};
        navigation.navigate('Profile',  { firebaseProps:firebaseProps,data: newData });

    }
    catch {
        //womp womp
    }
  }

  /**
   * Updates the user's perceived skill level for the sport they chose
   */
  const updateSkillLevel = async() => {
    try{
        const sportsRef = doc(db, 'sports', auth.currentUser.uid);
        await updateDoc(sportsRef,{skillLevel:skillLevel});
        const newData = {...initialSportData, skillLevel};
        navigation.navigate('Profile',  { firebaseProps:firebaseProps,data: newData });

    }
    catch {
        //womp womp
    }
  }
  /**
   * Navigates back to the Profile component
   */
  const onCancel= async() => {
    try{
        navigation.navigate('Profile',{  firebaseProps});
    }
    catch {
        //womp wpm[]
    }
  }


  return (
    <ScrollView>
      <KeyboardAvoidingView style={newstyles.container}
        behavior={ 'padding' }>
    <View style={newstyles.container}>
    <View style={newstyles.form}>
          <Text style={newstyles.title}>Edit Profile</Text>

      <View style={newstyles.inputContainer}>
            <Text style={{fontWeight: 'bold'}}>Update Name</Text>
            <TextInput
              style={newstyles.textInput}
              placeholder="Enter Name"
              value={name}
              onChangeText={(text) => setName(text)}
            />
            </View>
            <TouchableOpacity onPress={updateName} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Update  Name'}</Text>
          </TouchableOpacity>

        <View style={styles.inputContainer}>
            <Text> Current Sport: {sport}</Text>
            <Text style={{fontWeight: 'bold'}}>Update Sport</Text>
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
            <TouchableOpacity onPress={updateSport} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Update Sport'}</Text>
           </TouchableOpacity>
          

          <View style={styles.inputContainer}>
            <Text>Current Goal for playing: {goal}</Text>
            <Text style={{fontWeight: 'bold'}}>Update Goals</Text>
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
            <TouchableOpacity onPress={updateGoal} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Update Goal'}</Text>
           </TouchableOpacity>
          

          <View style={styles.inputContainer}>
            <Text>Current Skill Level: {skillLevel}</Text>
            <Text style={{fontWeight: 'bold'}}>Update Skill Level</Text>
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
            <TouchableOpacity onPress={updateSkillLevel} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Update Skill Level'}</Text>
           </TouchableOpacity>
       

          <View style={styles.inputContainer}>
            <Text>Current Min Skill Level Preference: {minSkillLevel}</Text>
            <Text style={{fontWeight: 'bold'}}>Update the minimum skill level you desire in the athletes you connect with</Text>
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
            <TouchableOpacity onPress={updateMinSkill} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Update min skill preference'}</Text>
          </TouchableOpacity>
       

          <View style={styles.inputContainer}>
          <Text>Current Max Skill Level Preference: {maxSkillLevel}</Text>
            <Text style={{fontWeight: 'bold'}}>Update the maximum skill level you desire in the athletes you connect with.</Text>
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
            <TouchableOpacity onPress={updateMaxSkill} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Update max skill preference'}</Text>
          </TouchableOpacity>
          

          <View style={newstyles.inputContainer}>
            <Text style={{fontWeight: 'bold'}}>Update Availability </Text>
            <TextInput
              style={newstyles.textInput}
              placeholder="initialSportData.availableDays"
              value={availableDays}
              onChangeText={(text) => setAvailableDays(text)}
            />
            </View>
            <TouchableOpacity onPress={updateAvailableDays} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Update Available Days'}</Text>
          </TouchableOpacity>
     

          <TouchableOpacity onPress={onCancel} style={newstyles.button}>
            <Text style={newstyles.buttonText}>{ 'Go Back To Profile'}</Text>
          </TouchableOpacity>
          </View>

    </View>
    </KeyboardAvoidingView>
    </ScrollView>
  );
};
const newstyles = {
    form: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        elevation: 3,
      },
    container: {
      flex: 1,
      padding: 20,
      justifyContent: 'center',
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
      height: 120,
      width: '100%',
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 5,
      
    },
    textInput: {
      height: 40,
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 5,
      paddingHorizontal: 10,
    },
    button: {
      backgroundColor: '#0000FF',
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

export default EditSportForm;
