import React, { useState, useEffect } from 'react';
import { View, Text, FlatList,TouchableOpacity} from 'react-native';
import { collection, query, where, getDocs,doc,addDoc,setDoc,getDoc } from 'firebase/firestore';
import EditSportForm from './EditProfile';
import Registration from './registration';
import {signOut} from "firebase/auth";

/**
 * Profile Component
 * 
 * This component displays the user's profile information, including their sports data.
 * Users can navigate to the Edit Profile screen to modify their profile information.
 * If the user has not yet registered, it provides a button to navigate to the Registration screen.
 * 
 * @component
 * @param {Object} navigation - React Navigation object for navigating between screens.
 * @param {Object} route.params - Parameters passed to the component, including  firebaseProps, and data (optional param).
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @param {Array} route.params.data - Array containing the user's sports data.
 * @returns {JSX.Element} JSX Element representing the Profile component.
 */
const Profile = ({route,navigation}) => {
  //not sure if firebaseProps.auth will work in declaration
  const { firebaseProps,loggedinUser=firebaseProps.auth.currentUser,setLoggedInUser,data={} } = route.params;
  
  const db = firebaseProps.db;
  const auth= firebaseProps.auth;
  //setLoggedInUser(auth.currentUser);
  

  const [sportsData, setSportsData] = useState(data||{});

  function logOut() {
    console.log('logOut'); 
    setLoggedInUser(null);
    signOut(auth); // Will eventually set auth.currentUser to null     
  }

  /**
   * 
   * CREDIT TO PROFESSOR LYN FOR THIS FUNCTION.
   *  returns true if and only if the two profile objects have the same key/value pairs. 
   * @param {*} sportData1 profile
   * @param {*} sportData2 profile
   * @returns 
   */
  function sportDataEquals(sportData1, sportData2) {
    //return false;
    return Object.keys(sportData1).every( key => 
      sportData1[key] === sportData2[key]
    )
  }

  if (!sportDataEquals(data, sportsData)) {
    console.log("Calling setSports data in unequal case; data = ", JSON.stringify(data));
    setSportsData(data);
  }
 



  /**
   * Gets most updated doc from sports collection for current user and sets the sportsData variable to be this updated information.
   * Is triggered in any changes in db, auth, or sportsData.
   */
  useEffect(() => {
    const loadSportsData = async () => {
        try {
          const sportsRef = doc(db, 'sports', auth.currentUser.uid);
          const sportsSnapshot = await getDoc(sportsRef);
  
          if (sportsSnapshot.exists()) {
            const sportData = sportsSnapshot.data();
            if (!sportDataEquals(sportData, sportsData)) {
              console.log("In loadSportsData, calling setSportsData");
              setSportsData(sportData);
            }
            // console.log("DATA",sportData);
          } else {
            console.log('Document does not exist!');
          }
        } catch (error) {
          console.error('Error loading sports data:', error.message);
        }
      };

    loadSportsData();
  }, [db, auth,sportsData]);

  /**
   * Navigate to the Edit Profile screen. Passes in  firebaseProps,initialSportData
   */
  const navigateToEditProfile = () => {
    navigation.navigate('EditProfile',  { firebaseProps, initialSportData:sportsData });
  };


/**
 * Renders a register button that takes user to registration screen if they have not yet registered. Otherwise renders the user's profile.
 */
return (
  <View style={customStyles.container}>
    <Text style={customStyles.title}>YOUR PROFILE</Text>
    {sportsData && JSON.stringify(sportsData) !== '{}' ? (
      // <FlatList data={sportsData} keyExtractor={(item) => item.id} renderItem={renderSportItem} />
      <View style={customStyles.sportItemContainer}>
    <View style={customStyles.sportItem}>
    <Text style={customStyles.label}><Text style={{fontWeight: 'bold'}}>Name:</Text> {sportsData.name}</Text>
    <Text style={customStyles.label}><Text style={{fontWeight: 'bold'}}>Sport:</Text> {sportsData.sport}</Text>
      <Text style={customStyles.label}><Text style={{fontWeight: 'bold'}}>Goal:</Text> {sportsData.goal}</Text>
      <Text style={customStyles.label}><Text style={{fontWeight: 'bold'}}>Skill Level:</Text> {sportsData.skillLevel}</Text>
      <Text style={customStyles.label}><Text style={{fontWeight: 'bold'}}>Min Skill Level:</Text> {sportsData.minSkillLevel}</Text>
      <Text style={customStyles.label}><Text style={{fontWeight: 'bold'}}>Max Skill Level:</Text> {sportsData.maxSkillLevel}</Text>
      <Text style={customStyles.label}><Text style={{fontWeight: 'bold'}}>Availability:</Text> {sportsData.availableDays}</Text>
    </View>
    <TouchableOpacity style={customStyles.button} onPress={navigateToEditProfile}>
        <Text style={customStyles.buttonText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={customStyles.button} onPress={logOut}>
        <Text style={customStyles.buttonText}>Logout</Text>
      </TouchableOpacity>

    </View>
   
    ) : (
      <View style={customStyles.buttonContainer}>
      
        <TouchableOpacity style={customStyles.button} onPress={() => navigation.navigate('Register', {  firebaseProps,initialSportData:sportsData,setSportsData:setSportsData })}>
        <Text style={customStyles.buttonText}>Register</Text>
        </TouchableOpacity> 
      </View>
    )}
  </View>
);
};

export default Profile;
const customStyles = {
    container: {
      flex: 1,
      padding: 20,
      justifyContent: 'center',
      backgroundColor: '#F8F8FF', // Background color
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
      textAlign: 'center',
      color: '#555', // Text color
    },
    sportItemContainer: {
      alignItems: 'center',
    },
    sportItem: {
      backgroundColor: '#fff', // Background color for the box
      padding: 20,
      borderRadius: 10,
      elevation: 3,
      marginBottom: 20,
      width: '80%', 
    },
    label: {
      fontSize: 16,
      marginBottom: 8,
      color: '#555', // Text color
    },
    button: {
        backgroundColor: '#0000FF',
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
        marginTop: 20,
      },
      buttonText: {
        color: '#fff',
        fontWeight: 'bold',
      }
  };
  