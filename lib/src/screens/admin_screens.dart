import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'shared.dart';

class AdminUsersScreen extends ConsumerStatefulWidget {
  const AdminUsersScreen({super.key});
  @override
  ConsumerState<AdminUsersScreen> createState() => _AdminUsersScreenState();
}

class _AdminUsersScreenState extends ConsumerState<AdminUsersScreen> {
  final _search = TextEditingController();
  List<Map<String, dynamic>> _users = [];
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await appDio(ref).get(
        'admin/users',
        queryParameters: {'search': _search.text.trim(), 'limit': 50},
      );
      final data = asMap(response.data);
      if (mounted) {
        setState(() {
          _users = asMapList(data['users']);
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
    title: 'Kullanıcı yönetimi',
    child: Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
          child: TextField(
            controller: _search,
            onSubmitted: (_) => _load(),
            decoration: InputDecoration(
              labelText: 'Kullanıcı ara',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: IconButton(
                onPressed: _load,
                icon: const Icon(Icons.arrow_forward),
              ),
            ),
          ),
        ),
        Expanded(
          child: _loading
              ? const LoadingPanel()
              : _error != null
              ? ErrorPanel(message: _error!, onRetry: _load)
              : _users.isEmpty
              ? const EmptyPanel(
                  title: 'Kullanıcı bulunamadı',
                  body: 'Arama ölçütünü değiştir.',
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.builder(
                    itemCount: _users.length,
                    itemBuilder: (context, index) {
                      final user = _users[index];
                      return ListTile(
                        leading: const CircleAvatar(
                          child: Icon(Icons.person_outline),
                        ),
                        title: Text(user['username']?.toString() ?? ''),
                        subtitle: Text(
                          '${user['email'] ?? ''}\nRoller: ${user['roles'] ?? 'yok'}',
                        ),
                        isThreeLine: true,
                        trailing: const Icon(Icons.manage_accounts_outlined),
                        onTap: () => context.push(
                          '/admin/users/${user['id']}/roles',
                          extra: user,
                        ),
                      );
                    },
                  ),
                ),
        ),
      ],
    ),
  );
}

class AdminUserRolesScreen extends ConsumerStatefulWidget {
  const AdminUserRolesScreen({required this.userId, this.user, super.key});
  final String userId;
  final Map<String, dynamic>? user;
  @override
  ConsumerState<AdminUserRolesScreen> createState() =>
      _AdminUserRolesScreenState();
}

class _AdminUserRolesScreenState extends ConsumerState<AdminUserRolesScreen> {
  List<Map<String, dynamic>> _roles = [];
  final Set<String> _selected = {};
  String? _error;
  bool _loading = true;
  bool _saving = false;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final responses = await Future.wait([
        appDio(ref).get('admin/roles'),
        appDio(ref).get(
          'admin/users',
          queryParameters: {
            'search': widget.user?['username'] ?? '',
            'limit': 100,
          },
        ),
      ]);
      final users = asMapList(asMap(responses[1].data)['users']);
      final user =
          users
              .where((item) => item['id'].toString() == widget.userId)
              .firstOrNull ??
          widget.user ??
          {};
      final assigned = user['roles']?.toString().split(',') ?? <String>[];
      if (mounted) {
        setState(() {
          _roles = asMapList(responses[0].data);
          _selected.addAll(assigned.where((role) => role.isNotEmpty));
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

  Future<void> _save() async {
    if (_selected.isEmpty) {
      showMessage(context, 'En az bir rol seç.');
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await appDio(ref).put(
        'admin/users/${widget.userId}/roles',
        data: {'roleCodes': _selected.toList()},
      );
      if (mounted) {
        showMessage(context, 'Roller güncellendi.');
        context.pop();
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
    title: 'Rol ve izin yönetimi',
    child: _loading
        ? const LoadingPanel()
        : _error != null && _roles.isEmpty
        ? ErrorPanel(message: _error!, onRetry: _load)
        : ListView(
            padding: const EdgeInsets.all(18),
            children: [
              Text(
                'Kullanıcı: ${widget.user?['username'] ?? widget.userId}',
                style: const TextStyle(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 8),
              for (final role in _roles)
                Card(
                  child: CheckboxListTile(
                    value: _selected.contains(role['code']),
                    onChanged: (enabled) => setState(() {
                      enabled == true
                          ? _selected.add(role['code'].toString())
                          : _selected.remove(role['code'].toString());
                    }),
                    title: Text(
                      role['name']?.toString() ?? role['code'].toString(),
                    ),
                    subtitle: Text(
                      '${role['description'] ?? ''}\nİzinler: ${(role['permissions'] as List? ?? []).join(', ')}',
                    ),
                  ),
                ),
              if (_error != null)
                Text(
                  _error!,
                  style: TextStyle(color: Theme.of(context).colorScheme.error),
                ),
              const SizedBox(height: 12),
              FilledButton(
                onPressed: _saving ? null : _save,
                child: Text(_saving ? 'Kaydediliyor…' : 'Rolleri kaydet'),
              ),
            ],
          ),
  );
}
