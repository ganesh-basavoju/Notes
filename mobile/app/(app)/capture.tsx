import { View, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import { useState, useRef, useEffect } from 'react';
import * as FileSystem from 'expo-file-system';

export default function CaptureScreen() {
    const router = useRouter();
    const [permission, requestPermission] = useCameraPermissions();
    const [audioPermission, setAudioPermission] = useState(false);
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [photo, setPhoto] = useState<string | null>(null);
    const cameraRef = useRef<CameraView>(null);

    useEffect(() => {
        (async () => {
            const { status } = await Audio.requestPermissionsAsync();
            setAudioPermission(status === 'granted');
        })();
    }, []);

    if (!permission) return <View />;
    if (!permission.granted) {
        return (
            <View className="flex-1 justify-center items-center bg-black">
                <Text className="text-white mb-4">Camera permission needed</Text>
                <TouchableOpacity onPress={requestPermission} className="bg-brand-indigo px-4 py-2 rounded">
                    <Text className="text-white">Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const takePicture = async () => {
        if (cameraRef.current) {
            try {
                const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
                setPhoto(photo?.uri || null);
            } catch (error) {
                Alert.alert("Error", "Failed to take photo");
            }
        }
    };

    const startRecording = async () => {
        try {
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });
            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
            setRecording(recording);
        } catch (err) {
            Alert.alert('Failed to start recording', err.message);
        }
    };

    const stopRecording = async () => {
        if (!recording) return;
        setRecording(null);
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI(); 
        console.log('Recording stopped and stored at', uri);
        Alert.alert("Note Recorded", "Audio note captured successfully.");
        // Here we would upload the file or save to local queue
    };

    const handleRetake = () => setPhoto(null);

    const handleSave = () => {
        // Upload photo logic
        Alert.alert("Saved", "Photo saved to session.");
        setPhoto(null);
    };

    return (
        <View className="flex-1 bg-black">
            {photo ? (
                <View className="flex-1">
                    <Image source={{ uri: photo }} className="flex-1" />
                    <View className="absolute bottom-10 left-0 right-0 flex-row justify-around">
                        <TouchableOpacity onPress={handleRetake} className="bg-red-500 p-4 rounded-xl">
                            <Text className="text-white font-bold">Retake</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleSave} className="bg-brand-emerald p-4 rounded-xl">
                            <Text className="text-white font-bold">Save Photo</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <CameraView style={{ flex: 1 }} ref={cameraRef}>
                    <View className="flex-1 justify-between p-6 pt-12">
                        <TouchableOpacity onPress={() => router.back()} className="self-start bg-black/50 p-2 rounded-lg">
                             <Text className="text-white">Close</Text>
                        </TouchableOpacity>

                        <View className="items-center space-y-8 pb-10">
                            {/* Record Button */}
                            <TouchableOpacity 
                                className={`w-64 h-20 rounded-2xl items-center justify-center border ${recording ? 'bg-red-500/80 border-red-500' : 'bg-black/50 border-white/20'}`}
                                onLongPress={startRecording}
                                onPressOut={stopRecording}
                            >
                                <Text className="text-white font-bold text-lg">
                                    {recording ? 'Recording... (Release to Stop)' : 'Hold to Record Audio'}
                                </Text>
                            </TouchableOpacity>

                            {/* Shutter Button */}
                            <TouchableOpacity 
                                onPress={takePicture}
                                className="w-20 h-20 rounded-full border-4 border-white items-center justify-center bg-white/20"
                            >
                                <View className="w-16 h-16 rounded-full bg-white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </CameraView>
            )}
        </View>
    );
}
