import crashlytics from '@react-native-firebase/crashlytics';

const log = async msg => {
  if (msg) {
    console.log(msg);
    crashlytics().log(msg);
  }
};

export {log};
