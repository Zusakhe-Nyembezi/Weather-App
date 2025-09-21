import { Image, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View, StatusBar, ScrollView } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { theme } from "../assets/Theme/index";
import { CalendarDaysIcon, MagnifyingGlassCircleIcon } from 'react-native-heroicons/solid';
import { MapPinIcon } from 'react-native-heroicons/outline';
import { debounce, set }  from 'lodash';
import { fetchLocations, fetchWeatherForecast } from '../api/weather';
import { weatherImages } from "../constants/index";
import * as Progress from 'react-native-progress';
import { getData, storeData } from '../components/asyncStorage'

const Weather = () => {
  const [showSearch, toggleSearch] = useState(false);
  const [ locations, setLocations ] = useState([]);
  const [ weather, setWeather] = useState({});
  const [ loading, setLoading ] = useState(true);
 
  const handleLocation = (loc) => {
    // console.log('Location : ' + loc.name);
    setLocations([]);
    toggleSearch(false);
    setLoading(true);
    fetchWeatherForecast({
      cityName: loc.name,
      days: '7',
    }).then(data => {
      setWeather(data);
      setLoading(false);
      storeData('city : ', loc.name)
      // console.log('got forecast : ', data );
    })
  };

  const handleSearch = (value: string | any[]) => {
    //fetch locations
    if ( value.length > 2 ) {
      fetchLocations({cityName: value}).then(data => {
       setLocations(data);
      })
    }
  };

  useEffect( () => {
    fetchMyWeatherData();
  }, []);
 
  const handleTextBounce = useCallback(debounce(handleSearch, 1200), []);

  const { current, location } = weather;

  const fetchMyWeatherData = async () => {
    let myCity = await getData('city');
    let cityName = 'Port Elizabeth';

    if ( myCity ) cityName = myCity;
     
    
    fetchWeatherForecast({
      cityName,
      days: '7',
    }).then(data => {
      setWeather(data);
      setLoading(false);
    })
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Image 
        blurRadius={10} 
        source={require("../assets/images/background.png")} 
        style={styles.background} 
      />

      {
        loading?(
          <View style={{flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center'}}>
            <Progress.CircleSnail thickness={10} size={110} color={['rgba(0,0,0,0.7)', 'rgba(128,128,128,0.7)']} />
          </View>
        ):(
      <SafeAreaView style={{flex: 1}}>
        <View style={{height: '7%', marginHorizontal: 16, zIndex: 50}}>
          <View  
            style={[
              styles.searchBox, 
              { backgroundColor: showSearch ? theme.bgWhite(0.2) : 'transparent' }
            ]}
          >
            {showSearch && (
              <TextInput 
                style={styles.searchInput}
                onChangeText={handleTextBounce}
                placeholder="Search city"
                placeholderTextColor={'lightgrey'}
              />
            )}

            <TouchableOpacity 
              style={styles.searchButton}
              onPress={() => toggleSearch(!showSearch)}
            >
              <MagnifyingGlassCircleIcon size={25} color="white" />
            </TouchableOpacity>
          </View>

          

          {locations.length > 0 && showSearch && (
              <View style={styles.cityDisplay}>
                {
                  locations.map((loc, index) => {
                    let showBorder = index + 1 != locations.length;
                    let borderClass = showBorder ? 'border-b' : '';
                    return (
                      <TouchableOpacity 
                        key={index} 
                        onPress={() => handleLocation(loc)}
                        style={[styles.city, showBorder && styles.cityBorder]}
                      >
                        <MapPinIcon size={20} color="white" />
                        <Text style={styles.cityText}>
                          {loc?.name}, {loc?.country}
                        </Text>
                      </TouchableOpacity>
                    )
                  })
                }
              </View>
            )}
        </View>
        <View >
        {/* Foercast */}
        <View style={styles.forecastContainer}>
          {/** Location */}
          <Text style={styles.cityName}>
            {location?.name},
            <Text style={styles.region}>{' ' + location?.country}</Text>
          </Text>
          {/** weather image */}
          <View style={styles.weatherImage}>
            <Image
              style={{height: 208, width: 208}}
              source={weatherImages[current?.condition?.text]}
              //source={require('../assets/images/partly-cloudy.png')} 
            />
          </View>

          {/** More stats */}
          <View style={styles.degreeCelcius}>
            <Text style={styles.degreeText}>{current?.temp_c}&#176;</Text>
            <Text style={styles.weatherCondition}>{current?.condition?.text}</Text>
            
            <View style={styles.stats}>
            <View style={styles.forecastImageView}>
              <Image source={require('../assets/condition-icons/wind.png')} style={styles.forecastImage}/>
              <Text style={styles.forecastData}>{current?.wind_kph}km</Text>
            </View>            
            <View style={styles.forecastImageView}>
              <Image source={require('../assets/condition-icons/humidity.png')} style={styles.forecastImage}/>
              <Text style={styles.forecastData}>{current?.humidity}%</Text>
            </View>            
            <View style={styles.forecastImageView}>
              <Image source={require('../assets/condition-icons/sunny.png')} style={styles.forecastImage}/>
              <Text style={styles.forecastData}>{weather?.forecast?.forecastday[0]?.astro?.sunrise}</Text>
            </View>
          </View>
          </View>

          {/** forecast for next days */}
        <View style={styles.daysForecast}>
          <View style={styles.calendarView}>
            <CalendarDaysIcon size={22} color={'white'} />
            <Text style={styles.calenderText}>Daily forecast</Text>
          </View>
          <View>
            <ScrollView
              horizontal
              contentContainerStyle={{paddingHorizontal: 15}}
              showsHorizontalScrollIndicator={false}
            >
              {
                weather?.forecast?.forecastday?.map((item, index) => {
                  let date = new Date(item.date);
                  let options = {weekday: 'long'};
                  let dayName = date.toLocaleDateString('en-US', options);

                  return (
                    <View key={index} style={styles.horizontalView}>
                      <Image 
                        source={weatherImages[item?.day?.condition?.text]} 
                        style={{height: 44, width: 44}}
                      />
                      <Text style={{color: '#FFFFFF'}}>{dayName}</Text>
                      <Text style={{color: 'white', fontWeight: 'bold', fontSize: 20}}>{item?.day?.avgtemp_c}&#176;</Text>
                    </View>    
                  );               
                })
              }
            </ScrollView>
          </View>
        </View>
        </View>
        </View>
      </SafeAreaView>
        )
      }


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  background: {
    position: "absolute",
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  searchBox: {
    height: 45,
    flexDirection: "row",
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
    borderRadius: 45,
  },
  searchInput: {
    paddingLeft: 24,
    height: 40,       
    flex: 1,          
    fontSize: 16,     
    color: "#fff",    
  },
  searchButton: {
    padding: 10,      
    marginRight: 5,  
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  cityDisplay: {
    alignItems: 'center', 
    position: "absolute",
    width: "100%",
    borderColor: "#D1D5DB",   
    top: 64,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  city: {
    flexDirection: 'row',          
    alignItems: 'center',  
    justifyContent: 'flex-start',            
    paddingVertical: 12,            
    paddingHorizontal: 16,         
  },
  cityBorder: {
    borderBottomWidth: 1, 
    borderBottomColor: '#9CA3AF', 
  },
  cityText: {
    marginLeft: 8,
    color: "#fff",
    fontSize: 16
  },
  /** forcast */
  forecastContainer: {
    flex: 1,
    justifyContent: "space-evenly",
    alignSelf: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    width: '100%',
  },
  cityName: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 24,
    fontWeight: "bold",
  },
  region: {
    fontSize: 18,
    fontWeight: "600",
    color: "#D1D5DB",  
  },
  weatherImage: {
    flexDirection: "row",
    justifyContent: "center",
  },
  degreeCelcius: {
    width: '90%',
    alignSelf: 'center',
  },
  degreeText: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#FFFFFF",
    fontSize: 48,  
    marginLeft: 20, 
  },
  weatherCondition: {
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 20,
    letterSpacing: 1, 
  },
  /** Stats */
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 60,
  },
  forecastImageView: {
    flexDirection: 'row',
    marginRight: 8,
    alignItems: 'center',
  },
  forecastImage: {
    height: 24,
    width: 24,
    marginRight: 8,
  },
  forecastData: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  /** Days forecast */
  daysForecast: {
    marginBottom: 12,
    width: '100%',
  },
  calendarView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginRight: 8,
    marginLeft: 30,
    marginBottom: 10,
  },
  calenderText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 8,
  },
  horizontalView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: 96,
    paddingVertical: 12,
    borderRadius: 24,
    marginRight: 10,
    marginLeft: 10,
    marginBottom: 4,
    backgroundColor: theme.bgWhite(0.15)
  },
});

export default Weather;