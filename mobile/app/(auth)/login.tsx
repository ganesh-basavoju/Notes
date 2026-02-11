import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import api from '../../services/api';

export default function LoginScreen() {
    const router = useRouter();
    const setAuth = useAuthStore((state) => state.setAuth);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login', { email, password });
            setAuth(data.token, data);
            router.replace('/(app)/dashboard');
        } catch (error) {
            alert('Login failed. Please check credentials.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-brand-black justify-center px-6">
            <View className="mb-10">
                <Text className="text-brand-text text-4xl font-bold">BigLogic AI</Text>
                <Text className="text-brand-textDim text-lg mt-2">Field Notes System</Text>
            </View>

            <View className="gap-y-4">
                <View>
                    <Text className="text-brand-textDim mb-2">Email</Text>
                    <TextInput 
                        className="bg-brand-surface text-brand-text p-4 rounded-xl border border-white/10"
                        placeholder="user@example.com"
                        placeholderTextColor="#6b7280"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                    />
                </View>
                <View>
                    <Text className="text-brand-textDim mb-2">Password</Text>
                    <TextInput 
                        className="bg-brand-surface text-brand-text p-4 rounded-xl border border-white/10"
                        placeholder="••••••••"
                        placeholderTextColor="#6b7280"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </View>

                <TouchableOpacity 
                    onPress={handleLogin}
                    disabled={loading}
                    className="bg-brand-indigo p-4 rounded-xl items-center mt-6"
                >
                    <Text className="text-white font-bold text-lg">
                        {loading ? 'Signing in...' : 'Sign In'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
