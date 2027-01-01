import 'dart:convert';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../auth/auth_controller.dart';
import '../core/app_theme_preference.dart';
import 'shared.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});
  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  Map<String, dynamic> _profile = {};
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('auth/me');
      if (mounted) {
        setState(() {
          _profile = asMap(response.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const ScreenFrame(title: 'Profil', child: LoadingPanel());
    }
    if (_error != null) {
      return ScreenFrame(
        title: 'Profil',
        child: ErrorPanel(message: _error!, onRetry: _load),
      );
    }
    final roles = _profile['roles'] is List
        ? (_profile['roles'] as List).join(', ')
        : 'learner';
    final canManageLearning = hasAnyRole(_profile, {'learner', 'admin'});
    return ScreenFrame(
      title: 'Profil',
      child: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          CircleAvatar(
            radius: 36,
            child: Text(
              (_profile['username']?.toString().characters.firstOrNull ?? 'Ö')
                  .toUpperCase(),
              style: const TextStyle(fontSize: 26),
            ),
          ),
          const SizedBox(height: 12),
          Center(
            child: Text(
              _profile['username']?.toString() ?? 'Öğrenci',
              style: Theme.of(context).textTheme.titleLarge
                  ?.copyWith(fontWeight: FontWeight.w800),
            ),
          ),
          Center(child: Text(_profile['email']?.toString() ?? '')),
          const SizedBox(height: 18),
          Card(
            child: Column(
              children: [
                _ProfileStat(label: 'XP', value: '${_profile['xp'] ?? 0}'),
                _ProfileStat(
                  label: 'Seviye',
                  value: '${_profile['preferred_level'] ?? 'A1'}',
                ),
                _ProfileStat(
                  label: 'Günlük seri',
                  value: '${_profile['streak'] ?? 0} gün',
                ),
                _ProfileStat(label: 'Rol', value: roles),
              ],
            ),
          ),
          if (canManageLearning) ...[
            _ProfileLink(
              icon: Icons.edit_outlined,
              title: 'Profili düzenle',
              onTap: () async {
                await context.push('/profile/edit');
                if (mounted) _load();
              },
            ),
            _ProfileLink(
              icon: Icons.settings_outlined,
              title: 'Ayarlar',
              onTap: () => context.push('/settings'),
            ),
            _ProfileLink(
              icon: Icons.notifications_outlined,
              title: 'Bildirimler',
              onTap: () => context.push('/notifications'),
            ),
            _ProfileLink(
              icon: Icons.insights_outlined,
              title: 'Öğrenme raporu',
              onTap: () => context.push('/activity'),
            ),
          ],
          if (_profile['roles'] is List &&
              (_profile['roles'] as List).contains('admin'))
            _ProfileLink(
              icon: Icons.admin_panel_settings_outlined,
              title: 'Yönetim',
              onTap: () => context.push('/admin/users'),
            ),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: () => ref.read(authControllerProvider.notifier).logout(),
            icon: const Icon(Icons.logout),
            label: const Text('Çıkış yap'),
          ),
        ],
      ),
    );
  }
}

class _ProfileStat extends StatelessWidget {
  const _ProfileStat({required this.label, required this.value});
  final String label;
  final String value;
  @override
  Widget build(BuildContext context) => ListTile(
    title: Text(label),
    trailing: Text(value, style: const TextStyle(fontWeight: FontWeight.w700)),
  );
}

class _ProfileLink extends StatelessWidget {
  const _ProfileLink({
    required this.icon,
    required this.title,
    required this.onTap,
  });
  final IconData icon;
  final String title;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Card(
    margin: const EdgeInsets.symmetric(vertical: 4),
    child: ListTile(
      leading: Icon(icon),
      title: Text(title),
      trailing: const Icon(Icons.chevron_right),
      onTap: onTap,
    ),
  );
}

class EditProfileScreen extends ConsumerStatefulWidget {
  const EditProfileScreen({super.key});
  @override
  ConsumerState<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends ConsumerState<EditProfileScreen> {
  final _username = TextEditingController();
  bool _loading = true;
  bool _saving = false;
  String? _error;
  String? _loadError;
  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _username.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('auth/me');
      if (mounted) {
        setState(() {
          _username.text = asMap(response.data)['username']?.toString() ?? '';
          _loadError = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _loadError = readableError(error);
          _loading = false;
        });
      }
    }
  }

  Future<void> _save() async {
    final value = _username.text.trim();
    if (value.length < 3 || value.length > 32) {
      setState(() => _error = 'Kullanıcı adı 3–32 karakter olmalı.');
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await appDio(ref).patch('user/profile', data: {'username': value});
      if (mounted) {
        showMessage(context, 'Profil güncellendi.');
        context.pop(true);
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _saving = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Profili düzenle',
    child: _loading
        ? const LoadingPanel()
        : _loadError != null
        ? ErrorPanel(message: _loadError!, onRetry: _load)
        : ListView(
            padding: const EdgeInsets.all(20),
            children: [
              TextField(
                controller: _username,
                maxLength: 32,
                decoration: const InputDecoration(labelText: 'Kullanıcı adı'),
              ),
              if (_error != null)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  child: Text(
                    _error!,
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.error,
                    ),
                  ),
                ),
              FilledButton(
                onPressed: _saving ? null : _save,
                child: Text(
                  _saving ? 'Kaydediliyor…' : 'Değişiklikleri kaydet',
                ),
              ),
            ],
          ),
  );
}

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});
  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  String _level = 'A1';
  String _language = 'Turkish';
  String _theme = 'system';
  bool _notifications = true;
  bool _loading = true;
  bool _saving = false;
  String? _error;
  String? _loadError;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('user/settings');
      final data = asMap(response.data);
      if (mounted) {
        setState(() {
          _level = data['preferred_level']?.toString() ?? 'A1';
          _language = _normalizeLanguage(data['native_language']);
          _theme = data['theme']?.toString() ?? 'system';
          _notifications =
              data['notifications_enabled'] == 1 ||
              data['notifications_enabled'] == true;
          _loadError = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _loadError = readableError(error);
          _loading = false;
        });
      }
    }
  }

  String _normalizeLanguage(dynamic value) {
    const supported = {
      'Turkish': 'Turkish',
      'Türkçe': 'Turkish',
      'English': 'English',
      'İngilizce': 'English',
      'Spanish': 'Spanish',
      'İspanyolca': 'Spanish',
      'French': 'French',
      'Fransızca': 'French',
      'German': 'German',
      'Almanca': 'German',
    };
    return supported[value?.toString()] ?? 'Turkish';
  }

  Future<void> _save() async {
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await appDio(ref).patch(
        'user/settings',
        data: {
          'preferredLevel': _level,
          'nativeLanguage': _language,
          'theme': _theme,
          'notificationsEnabled': _notifications,
        },
      );
      if (mounted) {
        setState(() => _saving = false);
        ref.invalidate(appThemeModeProvider);
        showMessage(context, 'Ayarlar kaydedildi.');
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _saving = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Ayarlar',
    child: _loading
        ? const LoadingPanel()
        : _loadError != null
        ? ErrorPanel(message: _loadError!, onRetry: _load)
        : ListView(
            padding: const EdgeInsets.all(20),
            children: [
              DropdownButtonFormField<String>(
                initialValue: _level,
                decoration: const InputDecoration(
                  labelText: 'Öğrenme seviyesi',
                ),
                items: const ['A1', 'A2', 'B1', 'B2', 'C1']
                    .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                    .toList(),
                onChanged: (v) => setState(() => _level = v ?? 'A1'),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: _language,
                decoration: const InputDecoration(labelText: 'Ana dil'),
                items:
                    const ['Turkish', 'English', 'Spanish', 'French', 'German']
                        .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                        .toList(),
                onChanged: (v) => setState(() => _language = v ?? 'Turkish'),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: _theme,
                decoration: const InputDecoration(labelText: 'Tema tercihi'),
                items: const [
                  DropdownMenuItem(value: 'system', child: Text('Sistem')),
                  DropdownMenuItem(value: 'light', child: Text('Açık')),
                  DropdownMenuItem(value: 'dark', child: Text('Koyu')),
                ],
                onChanged: (v) => setState(() => _theme = v ?? 'system'),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Bildirimlere izin ver'),
                value: _notifications,
                onChanged: (v) => setState(() => _notifications = v),
              ),
              if (_error != null)
                Text(
                  _error!,
                  style: TextStyle(color: Theme.of(context).colorScheme.error),
                ),
              const SizedBox(height: 12),
              FilledButton(
                onPressed: _saving ? null : _save,
                child: Text(_saving ? 'Kaydediliyor…' : 'Ayarları kaydet'),
              ),
            ],
          ),
  );
}

class NotificationsScreen extends ConsumerStatefulWidget {
  const NotificationsScreen({super.key});
  @override
  ConsumerState<NotificationsScreen> createState() =>
      _NotificationsScreenState();
}

class _NotificationsScreenState extends ConsumerState<NotificationsScreen> {
  List<Map<String, dynamic>> _items = [];
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('user/notifications');
      if (mounted) {
        setState(() {
          _items = asMapList(response.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  Future<void> _markRead(Map<String, dynamic> item) async {
    try {
      await appDio(ref).patch('user/notifications/${item['id']}/read');
      if (mounted) {
        setState(() => item['read_at'] = DateTime.now().toIso8601String());
      }
    } catch (error) {
      if (mounted) showMessage(context, readableError(error));
    }
  }

  String _notificationMessage(Map<String, dynamic> item) {
    try {
      final payload = jsonDecode(item['payload_json']?.toString() ?? '{}');
      if (payload is Map && payload['message'] is String) {
        return payload['message'] as String;
      }
    } catch (_) {
      // Older notifications may not have a valid JSON payload.
    }
    return switch (item['type']) {
      'story_generated' => 'Yeni hikâyen hazır.',
      'quiz_completed' => 'Anlama testi tamamlandı.',
      _ => 'Öğrenme etkinliğinle ilgili yeni bir bildirim var.',
    };
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Bildirimler',
    child: _loading
        ? const LoadingPanel()
        : _error != null
        ? ErrorPanel(message: _error!, onRetry: _load)
        : _items.isEmpty
        ? const EmptyPanel(
            title: 'Yeni bildirimin yok',
            body: 'Öğrenme etkinliklerinle ilgili bildirimler burada görünür.',
          )
        : RefreshIndicator(
            onRefresh: _load,
            child: ListView(
              children: [
                for (final item in _items)
                  ListTile(
                    leading: Icon(
                      item['read_at'] == null
                          ? Icons.notifications_active_outlined
                          : Icons.notifications_none,
                    ),
                    title: Text(_notificationMessage(item)),
                    subtitle: Text(item['created_at']?.toString() ?? ''),
                    trailing: item['read_at'] == null
                        ? TextButton(
                            onPressed: () => _markRead(item),
                            child: const Text('Okundu'),
                          )
                        : null,
                  ),
              ],
            ),
          ),
  );
}

class ActivityReportScreen extends ConsumerStatefulWidget {
  const ActivityReportScreen({super.key});
  @override
  ConsumerState<ActivityReportScreen> createState() =>
      _ActivityReportScreenState();
}

class _ActivityReportScreenState extends ConsumerState<ActivityReportScreen> {
  Map<String, dynamic> _report = {};
  List<Map<String, dynamic>> _attempts = [];
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final responses = await Future.wait([
        appDio(ref).get('user/report'),
        appDio(ref).get('user/quiz-attempts'),
      ]);
      if (mounted) {
        setState(() {
          _report = asMap(responses[0].data);
          _attempts = asMapList(responses[1].data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Öğrenme raporu',
    child: _loading
        ? const LoadingPanel()
        : _error != null
        ? ErrorPanel(message: _error!, onRetry: _load)
        : ListView(
            padding: const EdgeInsets.all(18),
            children: [
              Card(
                child: Column(
                  children: [
                    _ReportValue(
                      label: 'Bu hafta oluşturulan hikâye',
                      value: '${_report['storiesThisWeek'] ?? 0}',
                    ),
                    _ReportValue(
                      label: 'Tamamlanan test',
                      value: '${_report['quizzesThisWeek'] ?? 0}',
                    ),
                    _ReportValue(
                      label: 'Toplam XP',
                      value: '${_report['xp'] ?? 0}',
                    ),
                    _ReportValue(
                      label: 'Günlük seri',
                      value: '${_report['streak'] ?? 0} gün',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              const Text(
                'Son testler',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
              ),
              for (final attempt in _attempts.take(10))
                ListTile(
                  leading: const Icon(Icons.quiz_outlined),
                  title: Text(attempt['topic']?.toString() ?? 'Hikâye'),
                  subtitle: Text(prettyDate(attempt['completed_at'])),
                  trailing: Text(
                    '${attempt['score'] ?? 0}/${attempt['total_questions'] ?? 0}',
                  ),
                ),
            ],
          ),
  );
}

class _ReportValue extends StatelessWidget {
  const _ReportValue({required this.label, required this.value});
  final String label;
  final String value;
  @override
  Widget build(BuildContext context) => ListTile(
    title: Text(label),
    trailing: Text(value, style: const TextStyle(fontWeight: FontWeight.w700)),
  );
}
