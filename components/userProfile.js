import React, { useState, useEffect } from 'react';
import { View, Text, FlatList,TouchableOpacity} from 'react-native';
import { collection, query, where, getDocs,doc,addDoc,setDoc,getDoc } from 'firebase/firestore';
/**
 * UserProfile Component
 * 
 * This component displays the profile information for a specific user.
 * It receives the user's information as props and renders it in a flat list.
 * 
 * @component
 * @param {Object} navigation - React Navigation object for navigating between screens.
 * @param {Object} route.params - firebaseProps and initialUserData.
 * @param {Object} route.params.firebaseProps - Object containing Firebase-related properties (db, auth, storage).
 * @param {Object} route.params.initialUserData - Initial user data to be displayed.
 * @returns {JSX.Element} JSX Element representing the UserProfile component.
 */
const UserProfile = ({route}) => {
    const {firebaseProps,initialUserData } = route.params;
  const db = firebaseProps.db;
  const auth= firebaseProps.auth;
  const [sportsData, setSportsData] = useState([]);

 
/**
   * Gets most updated doc from sports collection for current user and sets the sportsData variable to be this updated information.
   * Is triggered in any changes in db, auth.
   */
  useEffect(() => {
    const loadSportsData = async () => {
        try {
          const sportsRef = doc(db, 'sports', auth.currentUser.uid);
          const sportsSnapshot = await getDoc(sportsRef);
  
          if (sportsSnapshot.exists()) {
            const sportData = sportsSnapshot.data();
            setSportsData([sportData]);
          } else {
            console.log('Document does not exist!');
          }
        } catch (error) {
          console.error('Error loading sports data:', error.message);
        }
      };

    loadSportsData();
  }, [db, auth]);




return (
    <View style={customStyles.container}>
      <Text style={customStyles.title}>User Profile</Text>
      <View style={customStyles.sportItemContainer}>
    <View style={customStyles.sportItem}>
    <Text style={customStyles.label}>Name: {initialUserData.name}</Text>
      <Text style={customStyles.label}>Sport: {initialUserData.sport}</Text>
      <Text style={customStyles.label}>Goal: {initialUserData.goal}</Text>
      <Text style={customStyles.label}>Skill Level: {initialUserData.skillLevel}</Text>
      <Text style={customStyles.label}>Availability: {initialUserData.availableDays}</Text>
    </View>
    </View>
     
    </View>
    
  );
};

export default UserProfile;
const customStyles = {
    container: {
      flex: 1,
      padding: 20,
      justifyContent: 'center',
      backgroundColor: '#f0f0f0', 
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
      textAlign: 'center',
      color: '#333', 
    },
    sportItemContainer: {
      alignItems: 'center',
    },
    sportItem: {
      backgroundColor: '#fff',
      padding: 20,
      borderRadius: 10,
      elevation: 3,
      marginBottom: 20,
      width: '80%', 
    },
    label: {
      fontSize: 16,
      marginBottom: 8,
      color: '#555', 
    },
    button: {
        backgroundColor: '#4CAF50',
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