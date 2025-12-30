import analytics from '@react-native-firebase/analytics';

const events = {
  button_clicked: 'button_clicked',
  link_clicked: 'link_clicked',
  language_changed: 'language_changed',
  video_ended: 'video_ended',
  video_played: 'video_played',
  notification_opened: 'notification_opened',
  call: 'call',
  opened_map: 'opened_map',
  file_download: 'file_download',
  email_clicked: 'email_clicked',
};
const sendAnalytics = async (event, event_detail) => {
  console.log('logEvent', event, event_detail);
  await analytics().logEvent(event, {event_detail});
};
const sendScreenView = async screen_name => {
  if (screen_name) {
    console.log('visited - ' + screen_name);
    await analytics().logScreenView({
      screen_name: screen_name,
      screen_class: screen_name,
    });
  }
};

export {sendAnalytics, events, sendScreenView};
