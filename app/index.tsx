import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AuthenticationScreen from "../components/AuthenticationScreen";
import { ThemedText } from "../components/ThemedText";
import { ThemedView } from "../components/ThemedView";
import { IconSymbol } from "../components/ui/IconSymbol";

// Type definitions
interface Book {
  id: string;
  title: string;
  author: string;
  year: string;
  category: string;
}

interface NewBookForm {
  title: string;
  author: string;
  year: string;
  category: string;
}

interface BookItemProps {
  item: Book;
  onEdit: (book: Book) => void;
}

export default function HomeScreen() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // ข้อมูลหนังสือตัวอย่าง
  const [books, setBooks] = useState<Book[]>([
    {
      id: "1",
      title: "การเขียนโปรแกรม React Native",
      author: "นาย ก. หนังสือ",
      year: "2024",
      category: "เทคโนโลยี",
    },
    {
      id: "2",
      title: "ศิลปะการออกแบบ UI/UX",
      author: "นาง ข. ดีไซน์",
      year: "2023",
      category: "ออกแบบ",
    },
    {
      id: "3",
      title: "JavaScript ES6 ขั้นสูง",
      author: "นาย ค. โปรแกรม",
      year: "2024",
      category: "เทคโนโลยี",
    },
  ]);

  // State สำหรับ Modal และค้นหา
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ทั้งหมด");
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const [newBook, setNewBook] = useState<NewBookForm>({
    title: "",
    author: "",
    year: "",
    category: "",
  });

  // ฟิลเตอร์หนังสือตามการค้นหาและหมวดหมู่
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchText.toLowerCase()) ||
      book.author.toLowerCase().includes(searchText.toLowerCase());

    const matchesCategory =
      selectedCategory === "ทั้งหมด" || book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // รายการหมวดหมู่ที่ไม่ซ้ำ
  const categories = [
    "ทั้งหมด",
    ...new Set(books.map((book) => book.category)),
  ];

  // เปิด Modal สำหรับเพิ่มหนังสือใหม่
  const openAddModal = (): void => {
    setEditingBook(null);
    setNewBook({ title: "", author: "", year: "", category: "" });
    setModalVisible(true);
  };

  // เปิด Modal สำหรับแก้ไขหนังสือ
  const openEditModal = (book: Book): void => {
    setEditingBook(book);
    setNewBook({
      title: book.title,
      author: book.author,
      year: book.year,
      category: book.category,
    });
    setModalVisible(true);
  };

  // ฟังก์ชันเพิ่มหรือแก้ไขหนังสือ
  const saveBook = (): void => {
    if (!newBook.title.trim() || !newBook.author.trim()) {
      Alert.alert("แจ้งเตือน", "กรุณากรอกชื่อหนังสือและผู้แต่งให้ครบถ้วน");
      return;
    }

    if (editingBook) {
      // แก้ไขหนังสือเดิม
      setBooks((prevBooks) =>
        prevBooks.map((book) =>
          book.id === editingBook.id
            ? {
                ...book,
                title: newBook.title.trim(),
                author: newBook.author.trim(),
                year: newBook.year.trim() || "ไม่ระบุ",
                category: newBook.category.trim() || "ทั่วไป",
              }
            : book
        )
      );
      Alert.alert("สำเร็จ", "แก้ไขข้อมูลหนังสือเรียบร้อยแล้ว");
    } else {
      // เพิ่มหนังสือใหม่
      const book: Book = {
        id: Date.now().toString(),
        title: newBook.title.trim(),
        author: newBook.author.trim(),
        year: newBook.year.trim() || "ไม่ระบุ",
        category: newBook.category.trim() || "ทั่วไป",
      };
      setBooks((prevBooks) => [...prevBooks, book]);
      Alert.alert("สำเร็จ", "เพิ่มหนังสือใหม่เรียบร้อยแล้ว");
    }

    setNewBook({ title: "", author: "", year: "", category: "" });
    setModalVisible(false);
    setEditingBook(null);
  };

  // ฟังก์ชันลบหนังสือ
  const deleteBook = (id: string): void => {
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบหนังสือเล่มนี้หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: () =>
          setBooks((prevBooks) => prevBooks.filter((book) => book.id !== id)),
      },
    ]);
  };

  // ฟังก์ชันอัพเดทฟิลด์ใน newBook
  const updateNewBookField = (
    field: keyof NewBookForm,
    value: string
  ): void => {
    setNewBook((prev) => ({ ...prev, [field]: value }));
  };

  // ล้างการค้นหา
  const clearSearch = (): void => {
    setSearchText("");
    setSelectedCategory("ทั้งหมด");
  };

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  if (!isAuthenticated) {
    return <AuthenticationScreen onAuthSuccess={handleAuthSuccess} />;
  }

  // Component แสดงรายการหนังสือ
  const BookItem: React.FC<BookItemProps> = ({ item, onEdit }) => (
    <View style={styles.bookCard}>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <Text style={styles.bookAuthor}>ผู้แต่ง: {item.author}</Text>
        <View style={styles.bookDetails}>
          <Text style={styles.bookYear}>ปี: {item.year}</Text>
          <Text style={styles.bookCategory}>หมวด: {item.category}</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => onEdit(item)}
        >
          <IconSymbol name="pencil" size={18} color="#007AFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteBook(item.id)}
        >
          <IconSymbol name="trash" size={18} color="#ff4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText style={styles.headerTitle}>หนังสือทั้งหมด</ThemedText>
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <IconSymbol name="plus" size={24} color="#fff" />
          <Text style={styles.addButtonText}>เพิ่มหนังสือ</Text>
        </TouchableOpacity>
      </ThemedView>

      {/* ส่วนค้นหาและฟิลเตอร์ */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <IconSymbol name="magnifyingglass" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="ค้นหาชื่อหนังสือหรือผู้แต่ง..."
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText("")}>
              <IconSymbol name="xmark.circle.fill" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        {/* ฟิลเตอร์หมวดหมู่ */}
        <View style={styles.categoryContainer}>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.categoryButton,
                  selectedCategory === item && styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(item)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === item &&
                      styles.categoryButtonTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>

      {/* สถิติและปุ่มล้างการค้นหา */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          แสดง {filteredBooks.length} จาก {books.length} เล่ม
        </Text>
        {(searchText || selectedCategory !== "ทั้งหมด") && (
          <TouchableOpacity style={styles.clearButton} onPress={clearSearch}>
            <Text style={styles.clearButtonText}>ล้างการค้นหา</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList<Book>
        data={filteredBooks}
        keyExtractor={(item: Book) => item.id}
        renderItem={({ item }: { item: Book }) => (
          <BookItem item={item} onEdit={openEditModal} />
        )}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol name="book.closed" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchText || selectedCategory !== "ทั้งหมด"
                ? "ไม่พบหนังสือที่ตรงกับการค้นหา"
                : "ยังไม่มีหนังสือในคลัง"}
            </Text>
            <Text style={styles.emptySubText}>
              {searchText || selectedCategory !== "ทั้งหมด"
                ? "ลองเปลี่ยนคำค้นหาหรือหมวดหมู่"
                : "เริ่มต้นโดยการเพิ่มหนังสือเล่มแรกของคุณ"}
            </Text>
          </View>
        }
      />

      {/* Modal สำหรับเพิ่ม/แก้ไขหนังสือ */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardAvoidingView}
              >
                <ScrollView
                  contentContainerStyle={styles.scrollViewContent}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>
                      {editingBook ? "แก้ไขหนังสือ" : "เพิ่มหนังสือใหม่"}
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="ชื่อหนังสือ *"
                      placeholderTextColor="#666"
                      value={newBook.title}
                      onChangeText={(text: string) =>
                        updateNewBookField("title", text)
                      }
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="ผู้แต่ง *"
                      placeholderTextColor="#666"
                      value={newBook.author}
                      onChangeText={(text: string) =>
                        updateNewBookField("author", text)
                      }
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="ปีที่พิมพ์"
                      placeholderTextColor="#666"
                      value={newBook.year}
                      onChangeText={(text: string) =>
                        updateNewBookField("year", text)
                      }
                      keyboardType="numeric"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="หมวดหมู่"
                      placeholderTextColor="#666"
                      value={newBook.category}
                      onChangeText={(text: string) =>
                        updateNewBookField("category", text)
                      }
                    />

                    <View style={styles.modalButtons}>
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => {
                          setModalVisible(false);
                          setEditingBook(null);
                        }}
                      >
                        <Text style={styles.cancelButtonText}>ยกเลิก</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.saveButton}
                        onPress={saveBook}
                      >
                        <Text style={styles.saveButtonText}>
                          {editingBook ? "บันทึกการแก้ไข" : "บันทึก"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 30,
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: {
    color: "#fff",
    marginLeft: 8,
    fontSize: 16,
    fontWeight: "600",
  },
  searchContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    marginLeft: 8,
    paddingVertical: 0,
  },
  categoryContainer: {
    marginTop: 5,
  },
  categoryButton: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryButtonActive: {
    backgroundColor: "#007AFF",
  },
  categoryButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  categoryButtonTextActive: {
    color: "#fff",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#fff",
    marginBottom: 1,
  },
  statsText: {
    fontSize: 16,
    color: "#666",
  },
  clearButton: {
    backgroundColor: "#ff4444",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  clearButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  bookCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  bookDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bookYear: {
    fontSize: 12,
    color: "#999",
  },
  bookCategory: {
    fontSize: 12,
    color: "#007AFF",
    fontWeight: "500",
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  editButton: {
    padding: 8,
    marginRight: 8,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 16,
    fontWeight: "500",
    textAlign: "center",
  },
  emptySubText: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    minWidth: 320,
    alignSelf: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    color: "#333",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    marginRight: 8,
  },
  cancelButtonText: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
  },
  saveButton: {
    flex: 1,
    padding: 14,
    backgroundColor: "#007AFF",
    borderRadius: 8,
    marginLeft: 8,
  },
  saveButtonText: {
    textAlign: "center",
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  keyboardAvoidingView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
    width: "100%",
  },
});
